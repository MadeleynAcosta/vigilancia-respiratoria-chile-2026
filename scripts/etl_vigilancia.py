"""
ETL Vigilancia Respiratoria Chile 2026 (ISP + DEIS Minsal)
- Lee PDFs semanales del ISP en data/raw/isp_pdfs/ (si existen) y actualiza la serie.
- Lee el CSV de Atenciones de Urgencia del DEIS en data/raw/atenciones_urgencia_2026.csv (si existe).
- Exporta data/vigilancia_2026.json y data/processed/fact_isp_semanal.csv listos para el dashboard HTML.
"""

from pathlib import Path
import json
import re
import pandas as pd

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

BASE_DIR = Path(__file__).resolve().parent.parent
RAW_ISP_DIR = BASE_DIR / "data" / "raw" / "isp_pdfs"
RAW_DEIS_CSV = BASE_DIR / "data" / "raw" / "atenciones_urgencia_2026.csv"
PROCESSED_DIR = BASE_DIR / "data" / "processed"
OUT_JSON = BASE_DIR / "data" / "vigilancia_2026.json"

PROCESSED_DIR.mkdir(parents=True, exist_ok=True)
OUT_JSON.parent.mkdir(parents=True, exist_ok=True)

# 1. Base oficial verificada (ISP / Minsal / DEIS / OPS 2026)
VERIFIED_ISP_WEEKLY = [
    {
        "se": 3, "etiqueta": "SE 03 (ene)", "casos_analizados": None, "positividad_pct": 27.1,
        "virus_confirmados": 600, "predominante": "SARS-CoV-2", "grupo_etario_clave": "65 y más años",
        "hito": "Verano dominado por SARS-CoV-2 (36,8%)",
        "virus": {"SARS-CoV-2": {"n": 221, "pct": 36.8}},
        "fuente_url": "https://www.ispch.cl/documento/semana-3-2026/"
    },
    {
        "se": 12, "etiqueta": "SE 12 (22-28 mar)", "casos_analizados": 3150, "positividad_pct": 43.9,
        "virus_confirmados": 1461, "predominante": "Rinovirus", "grupo_etario_clave": "5-14 años",
        "hito": "Regreso a clases: Rinovirus alcanza 72,9%",
        "virus": {"Rinovirus": {"n": 1065, "pct": 72.9}, "SARS-CoV-2": {"n": 153, "pct": 10.5}},
        "fuente_url": "https://www.ispch.cl/documento/semana-12-2026/"
    },
    {
        "se": 24, "etiqueta": "SE 24 (14-20 jun)", "casos_analizados": 4894, "positividad_pct": 53.3,
        "virus_confirmados": 2867, "predominante": "Influenza A", "grupo_etario_clave": "5-14 años",
        "hito": "Peak invernal de urgencias por ETI / Influenza",
        "virus": {"Influenza A": {"n": 824, "pct": 28.7}},
        "fuente_url": "https://www.ispch.gob.cl/documento/semana-24-2026/"
    },
    {
        "se": 25, "etiqueta": "SE 25 (21-27 jun)", "casos_analizados": 4653, "positividad_pct": 51.4,
        "virus_confirmados": 2619, "predominante": "Influenza A", "grupo_etario_clave": "15-54 años",
        "hito": "Peak invernal de urgencias por Neumonía",
        "virus": {"Influenza A": {"n": 677, "pct": 25.9}, "VRS": {"n": 343, "pct": 13.1}},
        "fuente_url": "https://www.ispch.cl/documento/semana-25-2026/"
    },
    {
        "se": 32, "etiqueta": "SE 32 (9-15 ago)", "casos_analizados": None, "positividad_pct": 54.3,
        "virus_confirmados": 2703, "predominante": "Rinovirus", "grupo_etario_clave": "1-4 años",
        "hito": "Pico invernal de VRS (27,4%) y alta circulación pediátrica",
        "virus": {"Rinovirus": {"n": 876, "pct": 32.4}, "VRS": {"n": 741, "pct": 27.4}},
        "fuente_url": "https://ispch.gob.cl/documento/semana-32-2026/"
    },
    {
        "se": 33, "etiqueta": "SE 33 (ago)", "casos_analizados": None, "positividad_pct": 56.1,
        "virus_confirmados": 2939, "predominante": "Varios (peak invernal)", "grupo_etario_clave": "1-4 años",
        "hito": "Máxima positividad invernal (56,1%); SARS-CoV-2 en mínimo (0,2%)",
        "virus": {"SARS-CoV-2": {"n": 6, "pct": 0.2}},
        "fuente_url": "https://www.ispch.gob.cl/documento/semana-33-2026/"
    },
    {
        "se": 44, "etiqueta": "SE 44 (1-7 nov)", "casos_analizados": 3197, "positividad_pct": 49.0,
        "virus_confirmados": 1760, "predominante": "Rinovirus", "grupo_etario_clave": "1-4 años",
        "hito": "Inicio del repunte primaveral tardío (SARS-CoV-2: 50 casos)",
        "virus": {"Rinovirus": {"n": 853, "pct": 48.5}, "SARS-CoV-2": {"n": 50, "pct": 2.8}},
        "fuente_url": "https://www.ispch.gob.cl/wp-content/uploads/2026/11/Informe-circulacion-virus-respiratorios-SE44-10-11-2026.pdf"
    },
    {
        "se": 47, "etiqueta": "SE 47 (22-28 nov)", "casos_analizados": None, "positividad_pct": 53.1,
        "virus_confirmados": 2357, "predominante": "Rinovirus", "grupo_etario_clave": "1-4 años",
        "hito": "Última semana con Rinovirus líder (35,4%) antes del sorpasso",
        "virus": {
            "Rinovirus": {"n": 834, "pct": 35.4},
            "Influenza A": {"n": 719, "pct": 30.5},
            "Parainfluenza": {"n": 227, "pct": 9.6},
            "SARS-CoV-2": {"n": 171, "pct": 7.2},
            "Adenovirus": {"n": 158, "pct": 6.7},
            "Metapneumovirus": {"n": 97, "pct": 4.1},
            "VRS": {"n": 72, "pct": 3.1},
            "Influenza B": {"n": 42, "pct": 1.8},
            "OVR": {"n": 37, "pct": 1.6}
        },
        "fuente_url": "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE47-01-12-2026_V2.pdf"
    },
    {
        "se": 48, "etiqueta": "SE 48 (29 nov-5 dic)", "casos_analizados": None, "positividad_pct": 55.8,
        "virus_confirmados": 2523, "casos_positivos": 2285, "predominante": "Influenza A", "grupo_etario_clave": "65 y más años",
        "hito": "Sorpasso de Influenza A (37,1%) en adultos mayores; linajes PJ.2.1 / BA.3.2",
        "virus": {
            "Influenza A": {"n": 937, "pct": 37.1},
            "Rinovirus": {"n": 729, "pct": 28.9},
            "SARS-CoV-2": {"n": 306, "pct": 12.1},
            "Parainfluenza": {"n": 234, "pct": 9.3},
            "Adenovirus": {"n": 149, "pct": 5.9},
            "VRS": {"n": 58, "pct": 2.3},
            "OVR": {"n": 31, "pct": 1.2},
            "Influenza B": {"n": 24, "pct": 1.0}
        },
        "fuente_url": "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE48-09-12-2026.pdf"
    },
    {
        "se": 49, "etiqueta": "SE 49 (6-12 dic)", "casos_analizados": None, "positividad_pct": 55.8,
        "virus_confirmados": 2468, "predominante": "Influenza A", "grupo_etario_clave": "65 y más años",
        "hito": "Peak primaveral de Parainfluenza (13,6%) asociado a laringitis",
        "virus": {
            "Influenza A": {"n": 877, "pct": 35.5},
            "Rinovirus": {"n": 647, "pct": 26.2},
            "SARS-CoV-2": {"n": 364, "pct": 14.8},
            "Parainfluenza": {"n": 335, "pct": 13.6},
            "Adenovirus": {"n": 122, "pct": 4.9},
            "Metapneumovirus": {"n": 49, "pct": 2.0},
            "VRS": {"n": 38, "pct": 1.6},
            "OVR": {"n": 23, "pct": 0.9},
            "Influenza B": {"n": 13, "pct": 0.5}
        },
        "fuente_url": "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE49-15-12-2026-V2.pdf"
    },
    {
        "se": 50, "etiqueta": "SE 50 (13-19 dic)", "casos_analizados": 4220, "casos_positivos": 2308, "positividad_pct": 54.7,
        "virus_confirmados": 2537, "predominante": "Influenza A", "grupo_etario_clave": "65 y más años",
        "hito": "SARS-CoV-2 salta al 2° lugar (21,6%); Influenza A se mantiene líder (36,0%)",
        "virus": {
            "Influenza A": {"n": 913, "pct": 36.0},
            "SARS-CoV-2": {"n": 547, "pct": 21.6},
            "Rinovirus": {"n": 542, "pct": 21.4},
            "Parainfluenza": {"n": 280, "pct": 11.0},
            "Adenovirus": {"n": 131, "pct": 5.2},
            "Metapneumovirus": {"n": 48, "pct": 1.9},
            "VRS": {"n": 36, "pct": 1.4},
            "OVR": {"n": 26, "pct": 1.0},
            "Influenza B": {"n": 14, "pct": 0.5}
        },
        "fuente_url": "https://www.ispch.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE50-22-12-2026.pdf"
    }
]

ACCUMULATED_SE01_50 = {
    "Rinovirus": 36.3,
    "Influenza A": 16.4,
    "VRS": 11.5,
    "Influenza B": 9.2,
    "Metapneumovirus": 7.1,
    "Parainfluenza": 6.3,
    "Adenovirus": 5.7,
    "SARS-CoV-2": 5.2,
    "OVR": 2.3
}


def parse_isp_pdfs(pdf_dir: Path) -> list[dict]:
    """Extrae resumen básico de PDFs semanales adicionales del ISP si existen."""
    if not pdf_dir.exists() or pdfplumber is None:
        return []

    parsed = []
    for pdf_path in sorted(pdf_dir.glob("*.pdf")):
        se_match = re.search(r"SE\s?(\d{1,2})", pdf_path.name, re.IGNORECASE)
        if not se_match:
            continue
        se_num = int(se_match.group(1))
        text_pages = []
        with pdfplumber.open(pdf_path) as pdf:
            for page in pdf.pages[:4]:
                text_pages.append(page.extract_text() or "")
        full_text = "\n".join(text_pages)

        pos_match = re.search(r"positividad[^0-9]{0,25}(\d{1,2}[,.]\d)\s?%", full_text, re.IGNORECASE)
        casos_match = re.search(r"analizaron\s+([\d\.]+)\s+casos", full_text, re.IGNORECASE)

        if pos_match:
            parsed.append({
                "se": se_num,
                "etiqueta": f"SE {se_num:02d}",
                "casos_analizados": int(casos_match.group(1).replace(".", "")) if casos_match else None,
                "positividad_pct": float(pos_match.group(1).replace(",", ".")),
                "virus_confirmados": None,
                "predominante": "Extraído PDF",
                "grupo_etario_clave": "Ver PDF",
                "hito": "",
                "virus": {},
                "fuente_url": str(pdf_path.name)
            })
    return parsed


def load_deis_urgencias(csv_path: Path) -> list[dict]:
    """
    Lee CSV oficial de Atenciones de Urgencia del DEIS (separador ';' y encoding latin-1/utf-8).
    Filtra causas respiratorias clave y agrega por Semana Estadística.
    """
    if not csv_path.exists():
        return []

    for enc in ("utf-8-sig", "latin-1"):
        try:
            df = pd.read_csv(csv_path, sep=";", encoding=enc, low_memory=False)
            break
        except UnicodeDecodeError:
            continue

    df.columns = [c.strip() for c in df.columns]
    # Nombres estándar habituales en datos abiertos DEIS (ajustar si el CSV 2026 cambia encabezados)
    col_se = next((c for c in df.columns if "semana" in c.lower()), None)
    col_causa = next((c for c in df.columns if "causa" in c.lower() or "glosa" in c.lower()), None)
    col_total = next((c for c in df.columns if c.lower() in ("total", "numtotal", "atenciones")), None)

    if not (col_se and col_causa and col_total):
        print(f"Columnas DEIS detectadas: {list(df.columns)} -> revisar mapeo.")
        return []

    causas_objetivo = {
        "IRA Alta": r"ira alta|infecci[oó]n respiratoria aguda alta",
        "Influenza": r"influenza",
        "Bronquitis/Bronquiolitis": r"bronquitis|bronquiolitis",
        "Neumonía": r"neumon[ií]a"
    }

    def map_causa(texto: str):
        t = str(texto).lower()
        for label, pattern in causas_objetivo.items():
            if re.search(pattern, t):
                return label
        return None

    df["grupo_causa"] = df[col_causa].apply(map_causa)
    df_resp = df.dropna(subset=["grupo_causa"]).copy()
    df_resp[col_total] = pd.to_numeric(df_resp[col_total], errors="coerce").fillna(0)

    pivot = (
        df_resp.pivot_table(index=col_se, columns="grupo_causa", values=col_total, aggfunc="sum", fill_value=0)
        .reset_index()
        .sort_values(col_se)
    )
    pivot.rename(columns={col_se: "se"}, inplace=True)
    pivot.to_csv(PROCESSED_DIR / "deis_urgencias_semanal.csv", index=False)
    return pivot.to_dict(orient="records")


def build_outputs():
    weekly_map = {row["se"]: row for row in VERIFIED_ISP_WEEKLY}
    for row in parse_isp_pdfs(RAW_ISP_DIR):
        if row["se"] not in weekly_map:
            weekly_map[row["se"]] = row

    weekly_sorted = [weekly_map[k] for k in sorted(weekly_map.keys())]

    # Exportar tabla plana para Power BI / análisis tabular
    flat_rows = []
    for w in weekly_sorted:
        for virus, vals in w["virus"].items():
            flat_rows.append({
                "anio": 2026,
                "se": w["se"],
                "etiqueta": w["etiqueta"],
                "casos_analizados": w["casos_analizados"],
                "positividad_pct": w["positividad_pct"],
                "virus_confirmados_total": w["virus_confirmados"],
                "agente": virus,
                "detecciones": vals["n"],
                "pct_semanal": vals["pct"],
                "pct_acumulado_se50": ACCUMULATED_SE01_50.get(virus),
                "grupo_etario_predominante": w["grupo_etario_clave"],
                "fuente_url": w["fuente_url"]
            })
    pd.DataFrame(flat_rows).to_csv(PROCESSED_DIR / "fact_isp_semanal.csv", index=False)

    payload = {
        "metadata": {
            "titulo": "Vigilancia Epidemiológica Respiratoria Chile 2026",
            "ultima_se_oficial": "SE 50 (13-19 diciembre 2026)",
            "nota_codetecciones": "El total de virus confirmados supera los casos positivos porque el ISP registra co-detecciones (2 o más virus en un mismo paciente)."
        },
        "isp_semanal": weekly_sorted,
        "isp_acumulado_se01_50": ACCUMULATED_SE01_50,
        "deis_resumen_semestre1": {
            "ventana": "SE 01 - SE 26 (2026)",
            "total_urgencias_respiratorias": 2329543,
            "influenza": 63518,
            "peak_influenza_se": 24,
            "neumonia": 102923,
            "peak_neumonia_se": 25
        },
        "deis_urgencias_semanal": load_deis_urgencias(RAW_DEIS_CSV),
        "vacunacion_minsal_2026": {
            "corte": "Agosto 2026 (Minsal)",
            "influenza_nacional_pct": 78.8,
            "influenza_dosis_millones": 8.2,
            "influenza_mayores_60_pct": 62.2,
            "influenza_ninos_6m_5a_pct": 63.8,
            "fallecidos_sin_vacuna_pct": 70.0,
            "hospitalizados_sin_vacuna_pct": 53.0,
            "nirsevimab_vrs_total_pct": 97.4,
            "nirsevimab_recien_nacidos_pct": 98.6,
            "nirsevimab_lactantes_pct": 96.2
        },
        "coqueluche_eno": {
            "fuente": "Minsal / OPS (Actualización 25 mar 2026)",
            "casos_2025": 3387,
            "defunciones_2025": 6,
            "casos_2026_se1_10": 1063,
            "defunciones_2026_se1_10": 1,
            "tasa_menores_1_anio_2026": 69.8
        }
    }

    OUT_JSON.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"OK -> Generado {OUT_JSON} y {PROCESSED_DIR / 'fact_isp_semanal.csv'}")


if __name__ == "__main__":
    build_outputs()
