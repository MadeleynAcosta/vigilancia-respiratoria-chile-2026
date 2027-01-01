/* ==========================================================================
   Controlador Principal — Vigilancia Epidemiológica Respiratoria Chile 2026
   ========================================================================== */

(function () {
  const ZOOM_VIRUS_ORDER = [
    "Influenza A",
    "SARS-CoV-2",
    "Rinovirus",
    "Parainfluenza",
    "Adenovirus",
    "Metapneumovirus",
    "VRS",
    "Influenza B",
    "OVR"
  ];

  const state = {
    data: window.VIGILANCIA_DATA,
    activeMilestoneSe: "12",
    annualMaxSe: 12,
    zoomType: "line",
    selectedViruses: ["Rinovirus", "Parainfluenza"],
    gapSort: "gap",
    vaccineFocus: "nirsevimab",
    clinicalFilter: "all",
    clinicalQuery: "",
    deisRows: null,
    deisIsDemo: false
  };

  /* ------------------------------------------------------------------------
     Tema Claro / Oscuro
     ------------------------------------------------------------------------ */
  function initTheme() {
    const saved = localStorage.getItem("vigilancia-theme");
    const initial = saved || "dark";
    applyTheme(initial);

    const btn = document.getElementById("theme-toggle");
    if (btn) {
      btn.addEventListener("click", () => {
        const current = document.documentElement.getAttribute("data-theme");
        const next = current === "dark" ? "light" : "dark";
        applyTheme(next);
        localStorage.setItem("vigilancia-theme", next);
        renderAllCharts();
      });
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    const label = document.querySelector("#theme-toggle .theme-label");
    if (label) label.textContent = theme === "dark" ? "Claro" : "Oscuro";
  }

  /* ------------------------------------------------------------------------
     Sincronización opcional con data/vigilancia_2026.json (cuando hay HTTP)
     ------------------------------------------------------------------------ */
  async function syncJsonIfAvailable() {
    if (window.location.protocol === "file:") return;
    try {
      const resp = await fetch("./data/vigilancia_2026.json", { cache: "no-store" });
      if (!resp.ok) return;
      const json = await resp.json();
      if (json && Array.isArray(json.isp_semanal) && json.isp_semanal.length > 0) {
        state.data = json;
        renderAllCharts();
        renderYoyTable();
        renderWeeklySources();
      }
    } catch {
      // Silencioso: usa el dataset oficial embebido en js/data.js
    }
  }

  /* ------------------------------------------------------------------------
     Acto 1: Hitos clicables y selector de virus
     ------------------------------------------------------------------------ */
  function showMilestoneBanner(week) {
    const el = document.getElementById("milestone-text");
    if (!el || !week) return;
    const pos = `${week.positividad_pct.toFixed(1).replace(".", ",")}%`;
    const det = week.virus_confirmados ? week.virus_confirmados.toLocaleString("es-CL") : "s/d";
    el.innerHTML = `<strong>${week.etiqueta}</strong> · Positividad <span class="mono">${pos}</span> · <span class="mono">${det}</span> virus confirmados · ${week.hito}. <a href="${week.fuente_url}" target="_blank" rel="noopener noreferrer">Ver informe ISP ↗</a>`;
  }

  function initMilestonePills() {
    const container = document.getElementById("milestone-pills");
    if (!container) return;
    container.addEventListener("click", e => {
      const btn = e.target.closest("[data-se]");
      if (!btn) return;
      const se = btn.getAttribute("data-se");
      state.activeMilestoneSe = se;
      state.annualMaxSe = null;
      container.querySelectorAll(".pill-btn").forEach(b => b.classList.toggle("active", b === btn));
      window.VigilanciaCharts.renderAnnualChart(state.data, state.activeMilestoneSe, showMilestoneBanner, null);

      if (se !== "all") {
        const w = state.data.isp_semanal.find(item => item.se === Number(se));
        if (w) showMilestoneBanner(w);
      } else {
        const el = document.getElementById("milestone-text");
        if (el) {
          el.textContent = "Haz clic en cualquier hito superior o en una barra del gráfico para inspeccionar el detalle oficial y el enlace al informe ISP.";
        }
      }
    });
  }

  function initZoomControls() {
    const toggleWrap = document.getElementById("virus-toggles");
    if (toggleWrap) {
      toggleWrap.innerHTML = ZOOM_VIRUS_ORDER.map(v => {
        const active = state.selectedViruses.includes(v);
        const color = window.PATHOGEN_COLORS[v] || "#94A3B8";
        return `<button type="button" class="virus-pill ${active ? "" : "inactive"}" data-virus="${v}" aria-pressed="${active}">
          <span class="swatch" style="background:${color}"></span>${v}
        </button>`;
      }).join("");

      toggleWrap.addEventListener("click", e => {
        const btn = e.target.closest("[data-virus]");
        if (!btn) return;
        const virus = btn.getAttribute("data-virus");
        const exists = state.selectedViruses.includes(virus);
        if (exists && state.selectedViruses.length === 1) return; // Mantener al menos 1 activo
        if (exists) {
          state.selectedViruses = state.selectedViruses.filter(v => v !== virus);
        } else {
          state.selectedViruses.push(virus);
        }
        btn.classList.toggle("inactive", exists);
        btn.setAttribute("aria-pressed", String(!exists));
        window.VigilanciaCharts.renderZoomChart(state.data, state.selectedViruses, state.zoomType);
      });
    }

    document.querySelectorAll("[data-zoom-type]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.zoomType = btn.getAttribute("data-zoom-type");
        document.querySelectorAll("[data-zoom-type]").forEach(b => b.classList.toggle("active", b === btn));
        window.VigilanciaCharts.renderZoomChart(state.data, state.selectedViruses, state.zoomType);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Acto 2: Ordenamiento de Brecha
     ------------------------------------------------------------------------ */
  function initGapControls() {
    document.querySelectorAll("[data-gap-sort]").forEach(btn => {
      btn.addEventListener("click", () => {
        state.gapSort = btn.getAttribute("data-gap-sort");
        document.querySelectorAll("[data-gap-sort]").forEach(b => b.classList.toggle("active", b === btn));
        window.VigilanciaCharts.renderGapChart(state.data, state.gapSort);
      });
    });
  }

  /* ------------------------------------------------------------------------
     Acto 4: Módulo Clínico (Filtros + Buscador en vivo)
     ------------------------------------------------------------------------ */
  function renderClinicalCards() {
    const grid = document.getElementById("clinical-grid");
    if (!grid) return;
    const q = state.clinicalQuery.trim().toLowerCase();

    const filtered = window.CLINICAL_PROFILES.filter(p => {
      const matchTag = state.clinicalFilter === "all" || p.tags.includes(state.clinicalFilter);
      if (!matchTag) return false;
      if (!q) return true;
      const haystack = `${p.nombre} ${p.cuadro} ${p.sintomas} ${p.riesgo} ${p.metrica}`.toLowerCase();
      return haystack.includes(q);
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<div class="card"><p class="card-subtitle">No se encontraron perfiles clínicos para ese filtro o búsqueda.</p></div>`;
      return;
    }

    grid.innerHTML = filtered.map(p => `
      <article class="clinical-card" style="border-top-color: ${p.color};">
        <div class="clinical-card-head">
          <h3 class="clinical-name">${p.nombre}</h3>
          <span class="clinical-metric mono">${p.metrica}</span>
        </div>
        <div class="clinical-syndrome">${p.cuadro}</div>
        <div class="clinical-row"><strong>Síntomas clave:</strong> ${p.sintomas}</div>
        <div class="clinical-alert"><strong>Grupo de foco y alerta:</strong> ${p.riesgo}</div>
      </article>
    `).join("");
  }

  function initClinicalControls() {
    const filters = document.getElementById("clinical-filters");
    if (filters) {
      filters.addEventListener("click", e => {
        const btn = e.target.closest("[data-filter]");
        if (!btn) return;
        state.clinicalFilter = btn.getAttribute("data-filter");
        filters.querySelectorAll(".pill-btn").forEach(b => b.classList.toggle("active", b === btn));
        renderClinicalCards();
      });
    }

    const search = document.getElementById("clinical-search");
    if (search) {
      search.addEventListener("input", e => {
        state.clinicalQuery = e.target.value || "";
        renderClinicalCards();
      });
    }
    renderClinicalCards();
  }

  /* ------------------------------------------------------------------------
     Módulo Extra: Cruce CSV DEIS (PapaParse local en navegador)
     ------------------------------------------------------------------------ */
  function mapDeisCausa(texto) {
    const t = String(texto || "").toLowerCase();
    if (/ira alta|infecci[oó]n respiratoria aguda alta/.test(t)) return "IRA Alta";
    if (/influenza/.test(t)) return "Influenza";
    if (/bronquitis|bronquiolitis/.test(t)) return "Bronquitis/Bronquiolitis";
    if (/neumon[ií]a/.test(t)) return "Neumonía";
    return null;
  }

  function processDeisFile(file) {
    const statusEl = document.getElementById("deis-status");
    if (!window.Papa) {
      setDeisStatus("PapaParse no se cargó. Verifica tu conexión a internet.", false);
      return;
    }

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      delimiter: "", // auto-detecta ';' o ','
      complete: results => {
        const rows = results.data || [];
        if (!rows.length) {
          setDeisStatus("El archivo CSV está vacío o no pudo leerse.", false);
          return;
        }
        const cols = Object.keys(rows[0]).map(c => c.trim());
        const colSe = cols.find(c => c.toLowerCase().includes("semana"));
        const colCausa = cols.find(c => c.toLowerCase().includes("causa") || c.toLowerCase().includes("glosa"));
        const colTotal = cols.find(c => ["total", "numtotal", "atenciones"].includes(c.toLowerCase()));

        if (!colSe || !colCausa || !colTotal) {
          setDeisStatus(`No se detectaron columnas estándar DEIS (semana / causa / total). Columnas encontradas: ${cols.slice(0, 8).join(", ")}`, false);
          return;
        }

        const agg = {};
        rows.forEach(r => {
          const se = parseInt(r[colSe], 10);
          const grupo = mapDeisCausa(r[colCausa]);
          const val = parseFloat(String(r[colTotal]).replace(/\./g, "").replace(",", ".")) || 0;
          if (!Number.isFinite(se) || !grupo) return;
          if (!agg[se]) {
            agg[se] = { se, "IRA Alta": 0, "Influenza": 0, "Bronquitis/Bronquiolitis": 0, "Neumonía": 0 };
          }
          agg[se][grupo] += val;
        });

        const sorted = Object.values(agg).sort((a, b) => a.se - b.se);
        if (!sorted.length) {
          setDeisStatus("No se encontraron filas con causas respiratorias reconocibles en el CSV.", false);
          return;
        }

        state.deisRows = sorted;
        state.deisIsDemo = false;
        setDeisStatus(`Archivo procesado localmente (${file.name}): ${sorted.length} semanas estadísticas cruzadas con positividad ISP.`, false);
        showDeisChart();
      },
      error: err => {
        setDeisStatus(`Error al leer CSV: ${err.message}`, false);
      }
    });
  }

  function loadDemoDeis() {
    // Estructura demostrativa claramente etiquetada como ejemplo de prueba (no son datos oficiales semana a semana)
    state.deisRows = [
      { se: 3,  "IRA Alta": 18400, "Influenza": 420,  "Bronquitis/Bronquiolitis": 3100,  "Neumonía": 1850 },
      { se: 12, "IRA Alta": 42100, "Influenza": 1150, "Bronquitis/Bronquiolitis": 7800,  "Neumonía": 2600 },
      { se: 24, "IRA Alta": 68500, "Influenza": 9800, "Bronquitis/Bronquiolitis": 14200, "Neumonía": 6400 },
      { se: 25, "IRA Alta": 64200, "Influenza": 8100, "Bronquitis/Bronquiolitis": 15100, "Neumonía": 7150 },
      { se: 32, "IRA Alta": 58900, "Influenza": 2900, "Bronquitis/Bronquiolitis": 18600, "Neumonía": 5900 },
      { se: 33, "IRA Alta": 60100, "Influenza": 2600, "Bronquitis/Bronquiolitis": 17900, "Neumonía": 5700 },
      { se: 44, "IRA Alta": 37400, "Influenza": 1900, "Bronquitis/Bronquiolitis": 8200,  "Neumonía": 3400 },
      { se: 47, "IRA Alta": 43800, "Influenza": 4100, "Bronquitis/Bronquiolitis": 9100,  "Neumonía": 3950 },
      { se: 48, "IRA Alta": 46200, "Influenza": 5800, "Bronquitis/Bronquiolitis": 9400,  "Neumonía": 4300 },
      { se: 49, "IRA Alta": 45100, "Influenza": 5500, "Bronquitis/Bronquiolitis": 8900,  "Neumonía": 4250 },
      { se: 50, "IRA Alta": 44600, "Influenza": 5900, "Bronquitis/Bronquiolitis": 8600,  "Neumonía": 4400 }
    ];
    state.deisIsDemo = true;
    setDeisStatus("MODO DEMOSTRACIÓN: Datos simulados para ilustrar la estructura del cruce CSV DEIS. Arrastra un archivo real de deis.minsal.cl para reemplazarlos.", true);
    showDeisChart();
  }

  function setDeisStatus(msg, isDemo) {
    const el = document.getElementById("deis-status");
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle("is-demo", Boolean(isDemo));
    el.hidden = false;
  }

  function showDeisChart() {
    const wrap = document.getElementById("deis-chart-container");
    const clearBtn = document.getElementById("btn-clear-deis");
    const title = document.getElementById("deis-chart-title");
    if (wrap) wrap.hidden = false;
    if (clearBtn) clearBtn.hidden = false;
    if (title) {
      title.textContent = state.deisIsDemo
        ? "Cruce DEIS vs. Positividad ISP (EJEMPLO DE DEMOSTRACIÓN)"
        : "Cruce en vivo: Atenciones de Urgencia DEIS vs. Positividad ISP";
    }
    window.VigilanciaCharts.renderDeisChart(state.deisRows, state.data.isp_semanal);
  }

  function initDeisUploader() {
    const dropZone = document.getElementById("drop-zone");
    const fileInput = document.getElementById("deis-file-input");
    const demoBtn = document.getElementById("btn-load-demo-deis");
    const clearBtn = document.getElementById("btn-clear-deis");

    if (dropZone && fileInput) {
      dropZone.addEventListener("click", () => fileInput.click());
      dropZone.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fileInput.click();
        }
      });
      dropZone.addEventListener("dragover", e => {
        e.preventDefault();
        dropZone.classList.add("drag-over");
      });
      dropZone.addEventListener("dragleave", () => dropZone.classList.remove("drag-over"));
      dropZone.addEventListener("drop", e => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          processDeisFile(e.dataTransfer.files[0]);
        }
      });
      fileInput.addEventListener("change", e => {
        if (e.target.files && e.target.files[0]) {
          processDeisFile(e.target.files[0]);
        }
      });
    }

    if (demoBtn) demoBtn.addEventListener("click", loadDemoDeis);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        state.deisRows = null;
        state.deisIsDemo = false;
        const wrap = document.getElementById("deis-chart-container");
        const statusEl = document.getElementById("deis-status");
        if (wrap) wrap.hidden = true;
        if (statusEl) statusEl.hidden = true;
        clearBtn.hidden = true;
      });
    }
  }

  /* ------------------------------------------------------------------------
     Tabla Comparativa Interanual: SE 50 (2025 vs 2026)
     ------------------------------------------------------------------------ */
  function renderYoyTable() {
    const tbody = document.getElementById("yoy-table-body");
    if (!tbody) return;
    const d25 = state.data.isp_se50_2025;
    const d26 = state.data.isp_semanal.find(w => w.se === 50);
    if (!d25 || !d26) return;

    const fmtInt = n => Number(n).toLocaleString("es-CL");
    const fmtPct = n => `${Number(n).toFixed(1).replace(".", ",")}%`;
    const fmtGrowth = (v25, v26) => {
      const pct = ((v26 - v25) / v25) * 100;
      const cls = pct >= 0 ? "yoy-up" : "yoy-down";
      const arrow = pct >= 0 ? "↑ +" : "↓ ";
      return `<span class="yoy-badge mono ${cls}">${arrow}${pct.toFixed(1).replace(".", ",")}%</span>`;
    };
    const fmtPp = (v25, v26) => {
      const diff = v26 - v25;
      const cls = diff >= 0 ? "yoy-up" : "yoy-down";
      const arrow = diff >= 0 ? "↑ +" : "↓ ";
      return `<span class="yoy-badge mono ${cls}">${arrow}${diff.toFixed(1).replace(".", ",")} pp</span>`;
    };

    const globalRows = [
      { label: "Exámenes analizados", v25: fmtInt(d25.casos_analizados), v26: fmtInt(d26.casos_analizados), badge: fmtGrowth(d25.casos_analizados, d26.casos_analizados) },
      { label: "Positividad global", v25: fmtPct(d25.positividad_pct), v26: fmtPct(d26.positividad_pct), badge: fmtPp(d25.positividad_pct, d26.positividad_pct) },
      { label: "Virus confirmados (total)", v25: fmtInt(d25.virus_confirmados), v26: fmtInt(d26.virus_confirmados), badge: fmtGrowth(d25.virus_confirmados, d26.virus_confirmados) }
    ];

    const virusOrder = ["Influenza A", "SARS-CoV-2", "Parainfluenza", "Rinovirus", "Adenovirus", "VRS", "Metapneumovirus", "OVR", "Influenza B"];
    const virusRows = virusOrder.map(v => {
      const n25 = d25.virus[v]?.n ?? 0;
      const n26 = d26.virus[v]?.n ?? 0;
      const color = window.PATHOGEN_COLORS[v] || "#94A3B8";
      return {
        label: `<span class="yoy-name"><span class="yoy-dot" style="background:${color}"></span>${v}</span>`,
        v25: fmtInt(n25),
        v26: fmtInt(n26),
        badge: fmtGrowth(n25, n26)
      };
    });

    tbody.innerHTML = `
      <tr class="yoy-group-row"><td colspan="4">Resumen semanal global</td></tr>
      ${globalRows.map(r => `
        <tr>
          <td><span class="yoy-name">${r.label}</span></td>
          <td class="num mono">${r.v25}</td>
          <td class="num mono"><strong>${r.v26}</strong></td>
          <td class="num">${r.badge}</td>
        </tr>
      `).join("")}
      <tr class="yoy-group-row"><td colspan="4">Detecciones confirmadas por virus</td></tr>
      ${virusRows.map(r => `
        <tr>
          <td>${r.label}</td>
          <td class="num mono">${r.v25}</td>
          <td class="num mono"><strong>${r.v26}</strong></td>
          <td class="num">${r.badge}</td>
        </tr>
      `).join("")}
    `;
  }

  /* ------------------------------------------------------------------------
     Fuentes semanales ISP
     ------------------------------------------------------------------------ */
  function renderWeeklySources() {
    const list = document.getElementById("weekly-sources-list");
    if (!list) return;
    list.innerHTML = state.data.isp_semanal.map(w => `
      <li>
        <a href="${w.fuente_url}" target="_blank" rel="noopener noreferrer">
          <strong>${w.etiqueta}</strong> — ${w.predominante} (${w.positividad_pct.toFixed(1).replace(".", ",")}% pos.)
        </a>
      </li>
    `).join("");
  }

  /* ------------------------------------------------------------------------
     Scrollytelling: revela y actualiza gráficos a medida que baja la página
     ------------------------------------------------------------------------ */
  function activateScrollyStep(stepEl) {
    const section = stepEl.closest(".scrolly-section");
    if (!section) return;
    const type = section.getAttribute("data-scrolly");

    section.querySelectorAll(".scrolly-step").forEach(el => {
      el.classList.toggle("is-active", el === stepEl);
    });

    if (type === "annual") {
      const se = stepEl.getAttribute("data-se") || "all";
      const maxSe = stepEl.getAttribute("data-max-se");
      state.activeMilestoneSe = se;
      state.annualMaxSe = maxSe ? Number(maxSe) : null;

      const pills = document.getElementById("milestone-pills");
      if (pills) {
        pills.querySelectorAll(".pill-btn").forEach(b => {
          b.classList.toggle("active", b.getAttribute("data-se") === se);
        });
      }

      window.VigilanciaCharts.renderAnnualChart(
        state.data,
        state.activeMilestoneSe,
        showMilestoneBanner,
        state.annualMaxSe
      );
      if (se !== "all") {
        const w = state.data.isp_semanal.find(item => item.se === Number(se));
        if (w) showMilestoneBanner(w);
      }
    } else if (type === "zoom") {
      const list = (stepEl.getAttribute("data-viruses") || "")
        .split(",")
        .map(s => s.trim())
        .filter(Boolean);
      if (list.length > 0) {
        state.selectedViruses = list;
        const wrap = document.getElementById("virus-toggles");
        if (wrap) {
          wrap.querySelectorAll(".virus-pill").forEach(btn => {
            const v = btn.getAttribute("data-virus");
            const active = state.selectedViruses.includes(v);
            btn.classList.toggle("inactive", !active);
            btn.setAttribute("aria-pressed", String(active));
          });
        }
        window.VigilanciaCharts.renderZoomChart(state.data, state.selectedViruses, state.zoomType);
      }
    } else if (type === "gap") {
      const sort = stepEl.getAttribute("data-gap-sort") || "gap";
      state.gapSort = sort;
      document.querySelectorAll("[data-gap-sort].seg-btn").forEach(b => {
        b.classList.toggle("active", b.getAttribute("data-gap-sort") === sort);
      });
      window.VigilanciaCharts.renderGapChart(state.data, state.gapSort);
    } else if (type === "vaccine") {
      const focus = stepEl.getAttribute("data-vac-focus") || "all";
      state.vaccineFocus = focus;
      window.VigilanciaCharts.renderVaccineChart(state.data, state.vaccineFocus);
    }
  }

  function initScrollytelling() {
    const steps = document.querySelectorAll(".scrolly-step");
    if (!steps.length) return;

    // Permitir clic directo en cualquier tarjeta narrativa
    steps.forEach(step => {
      step.addEventListener("click", () => activateScrollyStep(step));
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        entries => {
          entries.forEach(entry => {
            if (entry.isIntersecting) {
              activateScrollyStep(entry.target);
            }
          });
        },
        {
          root: null,
          rootMargin: "-35% 0px -45% 0px",
          threshold: 0.05
        }
      );
      steps.forEach(step => observer.observe(step));
    }
  }

  function initScrollReveal() {
    const els = document.querySelectorAll(".reveal-on-scroll");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach(el => el.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    els.forEach(el => observer.observe(el));
  }

  function renderAllCharts() {
    window.VigilanciaCharts.renderAnnualChart(
      state.data,
      state.activeMilestoneSe,
      showMilestoneBanner,
      state.annualMaxSe
    );
    window.VigilanciaCharts.renderZoomChart(state.data, state.selectedViruses, state.zoomType);
    window.VigilanciaCharts.renderGapChart(state.data, state.gapSort);
    window.VigilanciaCharts.renderYoyChart(state.data);
    window.VigilanciaCharts.renderVaccineChart(state.data, state.vaccineFocus);
    if (state.deisRows) {
      window.VigilanciaCharts.renderDeisChart(state.deisRows, state.data.isp_semanal);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMilestonePills();
    initZoomControls();
    initGapControls();
    initClinicalControls();
    initDeisUploader();
    renderYoyTable();
    renderWeeklySources();
    renderAllCharts();
    initScrollytelling();
    initScrollReveal();
    syncJsonIfAvailable();
  });
})();
