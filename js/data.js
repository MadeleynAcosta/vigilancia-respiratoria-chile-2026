/* ==========================================================================
   Dataset Oficial Verificado — Vigilancia Respiratoria Chile 2026
   Embebido para compatibilidad sin servidor (file://) y GitHub Pages.
   Sincronizable automáticamente con ./data/vigilancia_2026.json.
   ========================================================================== */

window.PATHOGEN_COLORS = {
  "Influenza A": "#DC2626",
  "SARS-CoV-2": "#0D9488",
  "Rinovirus": "#475569",
  "Parainfluenza": "#D97706",
  "VRS": "#2563EB",
  "Adenovirus": "#7C3AED",
  "Metapneumovirus": "#EC4899",
  "Influenza B": "#94A3B8",
  "OVR": "#CBD5E1"
};

window.VIGILANCIA_DATA = {
  metadata: {
    titulo: "Vigilancia Epidemiológica Respiratoria Chile 2026",
    ultima_se_oficial: "SE 50 (13-19 diciembre 2026)",
    nota_codetecciones: "El total de virus confirmados supera los casos positivos porque el ISP registra co-detecciones (2 o más virus en un mismo paciente)."
  },
  isp_semanal: [
    {
      se: 3, etiqueta: "SE 03 (ene)", casos_analizados: null, positividad_pct: 27.1,
      virus_confirmados: 600, predominante: "SARS-CoV-2", grupo_etario_clave: "65 y más años",
      hito: "Verano dominado por SARS-CoV-2 (36,8%)",
      virus: { "SARS-CoV-2": { n: 221, pct: 36.8 } },
      fuente_url: "https://www.ispch.cl/documento/semana-3-2026/"
    },
    {
      se: 12, etiqueta: "SE 12 (22-28 mar)", casos_analizados: 3150, positividad_pct: 43.9,
      virus_confirmados: 1461, predominante: "Rinovirus", grupo_etario_clave: "5-14 años",
      hito: "Regreso a clases: Rinovirus alcanza 72,9%",
      virus: { "Rinovirus": { n: 1065, pct: 72.9 }, "SARS-CoV-2": { n: 153, pct: 10.5 } },
      fuente_url: "https://www.ispch.cl/documento/semana-12-2026/"
    },
    {
      se: 24, etiqueta: "SE 24 (14-20 jun)", casos_analizados: 4894, positividad_pct: 53.3,
      virus_confirmados: 2867, predominante: "Influenza A", grupo_etario_clave: "5-14 años",
      hito: "Peak invernal de urgencias por ETI / Influenza (63.518 en S1 DEIS)",
      virus: { "Influenza A": { n: 824, pct: 28.7 } },
      fuente_url: "https://www.ispch.gob.cl/documento/semana-24-2026/"
    },
    {
      se: 25, etiqueta: "SE 25 (21-27 jun)", casos_analizados: 4653, positividad_pct: 51.4,
      virus_confirmados: 2619, predominante: "Influenza A", grupo_etario_clave: "15-54 años",
      hito: "Peak invernal de urgencias por Neumonía (102.923 en S1 DEIS)",
      virus: { "Influenza A": { n: 677, pct: 25.9 }, "VRS": { n: 343, pct: 13.1 } },
      fuente_url: "https://www.ispch.cl/documento/semana-25-2026/"
    },
    {
      se: 32, etiqueta: "SE 32 (9-15 ago)", casos_analizados: null, positividad_pct: 54.3,
      virus_confirmados: 2703, predominante: "Rinovirus", grupo_etario_clave: "1-4 años",
      hito: "Pico invernal de VRS (27,4%) y alta circulación pediátrica",
      virus: { "Rinovirus": { n: 876, pct: 32.4 }, "VRS": { n: 741, pct: 27.4 } },
      fuente_url: "https://ispch.gob.cl/documento/semana-32-2026/"
    },
    {
      se: 33, etiqueta: "SE 33 (ago)", casos_analizados: null, positividad_pct: 56.1,
      virus_confirmados: 2939, predominante: "Varios (peak invernal)", grupo_etario_clave: "1-4 años",
      hito: "Máxima positividad invernal (56,1%); SARS-CoV-2 en mínimo (0,2%)",
      virus: { "SARS-CoV-2": { n: 6, pct: 0.2 } },
      fuente_url: "https://www.ispch.gob.cl/documento/semana-33-2026/"
    },
    {
      se: 44, etiqueta: "SE 44 (1-7 nov)", casos_analizados: 3197, positividad_pct: 49.0,
      virus_confirmados: 1760, predominante: "Rinovirus", grupo_etario_clave: "1-4 años",
      hito: "Inicio del repunte primaveral tardío (SARS-CoV-2: 50 casos)",
      virus: { "Rinovirus": { n: 853, pct: 48.5 }, "SARS-CoV-2": { n: 50, pct: 2.8 } },
      fuente_url: "https://www.ispch.gob.cl/wp-content/uploads/2026/11/Informe-circulacion-virus-respiratorios-SE44-10-11-2026.pdf"
    },
    {
      se: 47, etiqueta: "SE 47 (22-28 nov)", casos_analizados: null, positividad_pct: 53.1,
      virus_confirmados: 2357, predominante: "Rinovirus", grupo_etario_clave: "1-4 años",
      hito: "Última semana con Rinovirus líder (35,4%) antes del sorpasso",
      virus: {
        "Rinovirus": { n: 834, pct: 35.4 },
        "Influenza A": { n: 719, pct: 30.5 },
        "Parainfluenza": { n: 227, pct: 9.6 },
        "SARS-CoV-2": { n: 171, pct: 7.2 },
        "Adenovirus": { n: 158, pct: 6.7 },
        "Metapneumovirus": { n: 97, pct: 4.1 },
        "VRS": { n: 72, pct: 3.1 },
        "Influenza B": { n: 42, pct: 1.8 },
        "OVR": { n: 37, pct: 1.6 }
      },
      fuente_url: "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE47-01-12-2026_V2.pdf"
    },
    {
      se: 48, etiqueta: "SE 48 (29 nov-5 dic)", casos_analizados: null, casos_positivos: 2285, positividad_pct: 55.8,
      virus_confirmados: 2523, predominante: "Influenza A", grupo_etario_clave: "65 y más años",
      hito: "Sorpasso de Influenza A (37,1%) en adultos mayores; linajes PJ.2.1 / BA.3.2",
      virus: {
        "Influenza A": { n: 937, pct: 37.1 },
        "Rinovirus": { n: 729, pct: 28.9 },
        "SARS-CoV-2": { n: 306, pct: 12.1 },
        "Parainfluenza": { n: 234, pct: 9.3 },
        "Adenovirus": { n: 149, pct: 5.9 },
        "VRS": { n: 58, pct: 2.3 },
        "OVR": { n: 31, pct: 1.2 },
        "Influenza B": { n: 24, pct: 1.0 }
      },
      fuente_url: "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE48-09-12-2026.pdf"
    },
    {
      se: 49, etiqueta: "SE 49 (6-12 dic)", casos_analizados: null, positividad_pct: 55.8,
      virus_confirmados: 2468, predominante: "Influenza A", grupo_etario_clave: "65 y más años",
      hito: "Peak primaveral de Parainfluenza (13,6%) asociado a laringitis",
      virus: {
        "Influenza A": { n: 877, pct: 35.5 },
        "Rinovirus": { n: 647, pct: 26.2 },
        "SARS-CoV-2": { n: 364, pct: 14.8 },
        "Parainfluenza": { n: 335, pct: 13.6 },
        "Adenovirus": { n: 122, pct: 4.9 },
        "Metapneumovirus": { n: 49, pct: 2.0 },
        "VRS": { n: 38, pct: 1.6 },
        "OVR": { n: 23, pct: 0.9 },
        "Influenza B": { n: 13, pct: 0.5 }
      },
      fuente_url: "https://www.ispch.gob.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE49-15-12-2026-V2.pdf"
    },
    {
      se: 50, etiqueta: "SE 50 (13-19 dic)", casos_analizados: 4220, casos_positivos: 2308, positividad_pct: 54.7,
      virus_confirmados: 2537, predominante: "Influenza A", grupo_etario_clave: "65 y más años",
      hito: "SARS-CoV-2 salta al 2° lugar (21,6%); Influenza A se mantiene líder (36,0%)",
      virus: {
        "Influenza A": { n: 913, pct: 36.0 },
        "SARS-CoV-2": { n: 547, pct: 21.6 },
        "Rinovirus": { n: 542, pct: 21.4 },
        "Parainfluenza": { n: 280, pct: 11.0 },
        "Adenovirus": { n: 131, pct: 5.2 },
        "Metapneumovirus": { n: 48, pct: 1.9 },
        "VRS": { n: 36, pct: 1.4 },
        "OVR": { n: 26, pct: 1.0 },
        "Influenza B": { n: 14, pct: 0.5 }
      },
      fuente_url: "https://www.ispch.cl/wp-content/uploads/2026/12/Informe-circulacion-virus-respiratorios-SE50-22-12-2026.pdf"
    }
  ],
  isp_acumulado_se01_50: {
    "Rinovirus": 36.3,
    "Influenza A": 16.4,
    "VRS": 11.5,
    "Influenza B": 9.2,
    "Metapneumovirus": 7.1,
    "Parainfluenza": 6.3,
    "Adenovirus": 5.7,
    "SARS-CoV-2": 5.2,
    "OVR": 2.3
  },
  isp_se50_2025: {
    etiqueta: "SE 50 (2025)",
    casos_analizados: 3062,
    casos_positivos: 1402,
    positividad_pct: 45.8,
    virus_confirmados: 1513,
    grupo_etario_clave: "65 y más años (24,4%)",
    virus: {
      "Rinovirus": { n: 507, pct: 33.5 },
      "Influenza A": { n: 375, pct: 24.8 },
      "SARS-CoV-2": { n: 253, pct: 16.7 },
      "Parainfluenza": { n: 130, pct: 8.6 },
      "Adenovirus": { n: 93, pct: 6.1 },
      "Metapneumovirus": { n: 78, pct: 5.2 },
      "OVR": { n: 40, pct: 2.6 },
      "Influenza B": { n: 25, pct: 1.6 },
      "VRS": { n: 12, pct: 0.8 }
    },
    fuente: "Informe de Circulación de Virus Respiratorios ISP — SE 50 2025"
  },
  deis_resumen_semestre1: {
    ventana: "SE 01 - SE 26 (2026)",
    total_urgencias_respiratorias: 2329543,
    influenza: 63518,
    peak_influenza_se: 24,
    neumonia: 102923,
    peak_neumonia_se: 25
  },
  vacunacion_minsal_2026: {
    corte: "Agosto 2026 (Minsal)",
    influenza_nacional_pct: 78.8,
    influenza_dosis_millones: 8.2,
    influenza_mayores_60_pct: 62.2,
    influenza_ninos_6m_5a_pct: 63.8,
    fallecidos_sin_vacuna_pct: 70.0,
    hospitalizados_sin_vacuna_pct: 53.0,
    nirsevimab_vrs_total_pct: 97.4,
    nirsevimab_recien_nacidos_pct: 98.6,
    nirsevimab_lactantes_pct: 96.2
  },
  coqueluche_eno: {
    fuente: "Minsal / OPS (Actualización 25 mar 2026)",
    casos_2025: 3387,
    defunciones_2025: 6,
    casos_2026_se1_10: 1063,
    defunciones_2026_se1_10: 1,
    tasa_menores_1_anio_2026: 69.8
  }
};

window.CLINICAL_PROFILES = [
  {
    id: "influenza-a",
    nombre: "Influenza A (subclado H3N2-K)",
    color: "#DC2626",
    metrica: "SE 50: 36,0% (913 casos)",
    cuadro: "ETI / IRAG",
    sintomas: "Inicio brusco, fiebre alta, mialgias intensas, cefalea, decaimiento marcado, tos seca.",
    riesgo: "Mayor foco en 65+ años y no vacunados; alerta ante disnea o descompensación crónica.",
    tags: ["fiebre"]
  },
  {
    id: "sars-cov-2",
    nombre: "SARS-CoV-2 (linaje PJ.2.1 / Ómicron)",
    color: "#0D9488",
    metrica: "SE 50: 21,6% (547 casos)",
    cuadro: "Cuadro respiratorio alto / sistémico",
    sintomas: "Odinofagia, congestión, fiebre variable, fatiga; sin evidencia de mayor gravedad intrínseca en PJ.2.1.",
    riesgo: "Adultos y 65+ años sin refuerzo; vigilar dificultad respiratoria.",
    tags: ["fiebre"]
  },
  {
    id: "parainfluenza",
    nombre: "Parainfluenza",
    color: "#D97706",
    metrica: "SE 50: 11,0% (13,6% en SE 49)",
    cuadro: "Laringitis aguda obstructiva (principal causa viral)",
    sintomas: "Tos \"perruna\" o metálica, disfonía/ronquera, estridor inspiratorio (empeora de noche).",
    riesgo: "Niños pequeños; urgencia ante estridor en reposo o retracción costal.",
    tags: ["laringitis", "lactantes"]
  },
  {
    id: "rinovirus",
    nombre: "Rinovirus",
    color: "#475569",
    metrica: "SE 50: 21,4% · Acum: 36,3% (1° año)",
    cuadro: "Resfrío común y gatillante de bronquitis/crisis obstructivas",
    sintomas: "Inicio gradual, rinorrea abundante, estornudos, congestión; fiebre ausente o baja.",
    riesgo: "1–4 años y pacientes con asma/EPOC (sibilancias).",
    tags: ["lactantes"]
  },
  {
    id: "vrs-mpv-adv",
    nombre: "VRS / Metapneumovirus / Adenovirus",
    color: "#2563EB",
    metrica: "SE 50: Adv 5,2% · MPV 1,9% · VRS 1,4%",
    cuadro: "Bronquiolitis/bronquitis (VRS/MPV) y faringoconjuntivitis febril (Adv)",
    sintomas: "Tos húmeda, sibilancias, taquipnea; en Adenovirus fiebre persistente y conjuntivitis.",
    riesgo: "Lactantes menores de 1 año y preescolares (VRS 11,5% acumulado); vigilar apneas, cianosis o rechazo alimentario.",
    tags: ["lactantes", "fiebre"]
  },
  {
    id: "coqueluche",
    nombre: "Coqueluche (Bordetella pertussis — ENO)",
    color: "#B45309",
    metrica: "1.063 casos SE 1–10 2026 (3.387 en 2025)",
    cuadro: "Síndrome coqueluchoideo / Tos convulsiva",
    sintomas: "Definición Minsal: tos seca en accesos de 7 o más días (6m–11a) o 14 o más días (>11a), empeora de noche, estridor, vómito postusivo o apnea; fiebre alta poco común.",
    riesgo: "Menores de 1 año (mayor letalidad); emergencia SAMU 131 ante pausas respiratorias o cianosis.",
    tags: ["persistente", "bacteriana", "lactantes"]
  },
  {
    id: "mycoplasma",
    nombre: "Mycoplasma pneumoniae (bacteria atípica)",
    color: "#7C3AED",
    metrica: "Vigilancia activa ISP–CDC en 2026",
    cuadro: "Bronquitis prolongada / Neumonía atípica",
    sintomas: "Tos seca persistente de semanas, febrícula, malestar progresivo, cefalea.",
    riesgo: "Escolares y adultos jóvenes; no responde a antivirales ni a antibióticos betalactámicos habituales.",
    tags: ["persistente", "bacteriana"]
  }
];
