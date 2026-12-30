# Vigilancia Epidemiológica Respiratoria Chile 2026

Dashboard editorial interactivo basado estrictamente en informes oficiales verificados del **Instituto de Salud Pública (ISP)**, **Ministerio de Salud (Minsal / DEIS)** y la **Organización Panamericana de la Salud (OPS)** hasta la **Semana Epidemiológica 50 (13–19 de diciembre de 2026)**.

Diseñado con estética de periodismo de datos (*Our World in Data* / *Reuters Graphics*), 100% estático y listo para publicar en **GitHub Pages** sin paso de compilación (*build step*).

---

## Resumen del Hallazgo Epidemiológico

1. **Doble quiebre de estacionalidad:** Tras el peak invernal de positividad viral en **SE 33 (56,1%)**, la circulación respiratoria volvió a escalar en primavera tardía hasta **54,7% en SE 50** (`2.537` virus confirmados en `2.308` casos positivos de `4.220` analizados).
2. **Relevo viral en diciembre (SE 47 → SE 50):**
   - **Influenza A** (subclado A(H3N2)-K) desplazó a Rinovirus y lidera el rebrote con **36,0%** (`913` detecciones en SE 50 vs. `376` en SE 50 de 2025).
   - **SARS-CoV-2** (linaje PJ.2.1) triplicó su participación en tres semanas (**7,2% → 21,6%**, `547` detecciones), saltando al 2° lugar nacional.
   - **Parainfluenza** marcó un pico primaveral de **13,6%** en SE 49 (asociado a laringitis aguda obstructiva).
3. **Brecha vacunal y desplazamiento etario:** Mientras **Nirsevimab (VRS)** alcanzó **97,4%** de cobertura (recién nacidos `98,6%`, lactantes `96,2%`), la vacunación contra **Influenza en mayores de 60 años** quedó en **62,2%** (meta Minsal: 85%). En reportes centinela de agosto 2026, **70% de los fallecidos** y **53% de los hospitalizados** por influenza no estaban vacunados; en SE 48–50, los mayores de 65 años concentran la mayor carga de Influenza A.
4. **Alerta bacteriana independiente (ENO — Coqueluche):** `3.387` casos y `6` defunciones en 2025; `1.063` casos y `1` defunción solo entre SE 1 y SE 10 de 2026 (tasa `69,8 / 100.000` en menores de 1 año).

---

## Estructura del Repositorio

```text
vigilancia-respiratoria-chile-2026/
├── index.html                  # Aplicación principal (4 actos + módulo DEIS)
├── css/
│   └── styles.css              # Diseño editorial responsive + Modo Claro/Oscuro
├── js/
│   ├── data.js                 # Dataset oficial embebido (funciona incluso sin servidor)
│   ├── charts.js               # Gráficos interactivos con Chart.js 4 + Annotation
│   └── app.js                  # Filtros, comparador clínico y lector CSV DEIS (PapaParse)
├── data/
│   └── vigilancia_2026.json    # Dataset estructurado sincronizable vía ETL
├── scripts/
│   └── etl_vigilancia.py       # Pipeline Python para PDFs ISP y CSV DEIS
├── requirements.txt            # Dependencias Python (pandas, pdfplumber)
└── README.md
```

---

## Metodología y Nota Técnica sobre Co-detecciones

- **Integridad estricta:** No se interpolan semanas faltantes ni se inventan porcentajes. Cuando un informe semanal del ISP no desglosa un patógeno (ej. Metapneumovirus en SE 48), se mantiene como `null` en los datos y en los gráficos (`spanGaps: false`).
- **Co-detecciones virales:** El total de virus confirmados (`2.537` en SE 50) supera al número de casos positivos (`2.308`) porque el ISP registra co-detecciones (2 o más virus identificados en un mismo paciente).
- **Separación de capas epidemiológicas:** Los porcentajes virológicos del ISP, las notificaciones ENO (Coqueluche) y las atenciones de urgencia del DEIS corresponden a sistemas de vigilancia independientes y nunca se suman entre sí.

---

## Pipeline ETL (Actualización con nuevos PDFs ISP o CSV DEIS)

Si descargas nuevos informes semanales del ISP en `data/raw/isp_pdfs/` o el archivo oficial de Atenciones de Urgencia del DEIS en `data/raw/atenciones_urgencia_2026.csv`, ejecuta:

```bash
pip install -r requirements.txt
python scripts/etl_vigilancia.py
```

El script regenera automáticamente `./data/vigilancia_2026.json`, `./data/processed/fact_isp_semanal.csv` y (si existe el CSV DEIS) `./data/processed/deis_urgencias_semanal.csv`.

---

## Despliegue en GitHub Pages

1. Sube esta carpeta a un repositorio en GitHub (por ejemplo `vigilancia-respiratoria-chile-2026`).
2. Ve a **Settings → Pages**.
3. En **Source**, selecciona `Deploy from a branch`, rama `main` y carpeta `/ (root)`.
4. Guarda los cambios. Todos los enlaces en `./index.html` usan rutas relativas (`./css/styles.css`, `./js/app.js`), por lo que funcionará directamente en `https://<usuario>.github.io/<repositorio>/`.

Para probar localmente:

```bash
python -m http.server 8000
```

Luego abre `http://localhost:8000`.

---

## Fuentes Oficiales Verificadas

- [Portal ISP — Virus Respiratorios](https://www.ispch.gob.cl/virusrespiratorios/)
- [Alerta ISP — Influenza A(H3N2) subclado K (2025–2026)](https://www.ispch.gob.cl/alerta/influenza-ah3n2-subclado-k-2025-2026-revision-narrativa-de-la-literatura-internacional-para-apoyo-a-la-toma-de-decisiones-en-chile/)
- [Datos Abiertos DEIS — Minsal](https://deis.minsal.cl/#datosabiertos)
- [Informe Glosa 11 2026 (DEIS / Subsecretaría de Redes)](https://www.senado.cl/site/presupuesto/2026/cumplimiento/Glosas%202026/16%20Salud/1610_22284_16092026_subred.pdf)
- [Minsal — Situación Epidemiológica Coqueluche](https://epi.minsal.cl/coqueluche-situacion-epidemiologica/)
- [OPS — Actualización Epidemiológica Tos Ferina (25 mar 2026)](https://www.paho.org/sites/default/files/2026/03/25032026actualizacion-epi-tosferinaesfinal.pdf)
- [ISP–CDC — Vigilancia de Mycoplasma pneumoniae (ago 2026)](https://www.ispch.cl/noticia/delegacion-de-la-division-de-enfermedades-bacterianas-de-cdc-trabaja-junto-a-expertos-del-instituto-de-salud-publica/)
