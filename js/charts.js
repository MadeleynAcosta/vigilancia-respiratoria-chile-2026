/* ==========================================================================
   Módulo de Visualizaciones — Chart.js 4 + Annotation Plugin
   ========================================================================== */

window.VigilanciaCharts = (function () {
  const instances = {};

  function getThemeTokens() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      text: isDark ? "#E2E8F0" : "#0F172A",
      muted: isDark ? "#94A3B8" : "#64748B",
      grid: isDark ? "rgba(148, 163, 184, 0.14)" : "rgba(15, 23, 42, 0.08)",
      barBg: isDark ? "rgba(148, 163, 184, 0.25)" : "rgba(148, 163, 184, 0.32)",
      barHighlight: isDark ? "rgba(220, 38, 38, 0.55)" : "rgba(220, 38, 38, 0.45)",
      tooltipBg: isDark ? "#0F172A" : "#1E293B",
      tooltipBorder: isDark ? "#334155" : "#0F172A"
    };
  }

  function destroyIfExists(key) {
    if (instances[key]) {
      instances[key].destroy();
      delete instances[key];
    }
  }

  function formatNumber(n) {
    if (n === null || n === undefined) return "No reportado";
    return Number(n).toLocaleString("es-CL");
  }

  function formatPct(n) {
    if (n === null || n === undefined) return "No reportado";
    return `${Number(n).toFixed(1).replace(".", ",")}%`;
  }

  /* ------------------------------------------------------------------------
     ACTO 1A: Serie Anual Combinada (SE 03 – SE 50)
     ------------------------------------------------------------------------ */
  function renderAnnualChart(data, activeSe, onSelectWeek, maxSe) {
    destroyIfExists("annual");
    const canvas = document.getElementById("chart-annual");
    if (!canvas) return;
    const t = getThemeTokens();
    const weeks = data.isp_semanal;
    const labels = weeks.map(w => `SE ${String(w.se).padStart(2, "0")}`);
    const limit = maxSe ? Number(maxSe) : Infinity;

    const barColors = weeks.map(w => {
      if (w.se > limit) return "transparent";
      if (activeSe !== "all" && Number(activeSe) === w.se) return t.barHighlight;
      if (w.se >= 47) return t.isDark ? "rgba(220, 38, 38, 0.38)" : "rgba(220, 38, 38, 0.24)";
      return t.barBg;
    });

    instances.annual = new Chart(canvas, {
      data: {
        labels,
        datasets: [
          {
            type: "bar",
            label: "Virus confirmados (n)",
            data: weeks.map(w => (w.se <= limit ? w.virus_confirmados : null)),
            backgroundColor: barColors,
            borderRadius: 5,
            yAxisID: "yCount",
            order: 2
          },
          {
            type: "line",
            label: "Positividad global (%)",
            data: weeks.map(w => (w.se <= limit ? w.positividad_pct : null)),
            borderColor: "#DC2626",
            backgroundColor: "#DC2626",
            borderWidth: 2.8,
            pointRadius: weeks.map(w => {
              if (w.se > limit) return 0;
              return activeSe !== "all" && Number(activeSe) === w.se ? 7 : 4.5;
            }),
            pointHoverRadius: 7,
            tension: 0.25,
            yAxisID: "yPct",
            order: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 10, right: 10, top: 4 } },
        interaction: { mode: "index", intersect: false },
        onClick: (_, elements) => {
          if (elements && elements.length > 0 && typeof onSelectWeek === "function") {
            const idx = elements[0].index;
            onSelectWeek(weeks[idx]);
          }
        },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: { color: t.text, font: { family: "Inter", size: 12, weight: "600" }, boxWidth: 12 }
          },
          tooltip: {
            backgroundColor: t.tooltipBg,
            borderColor: t.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            callbacks: {
              title: items => {
                const w = weeks[items[0].dataIndex];
                return `${w.etiqueta} — Predominante: ${w.predominante}`;
              },
              afterBody: items => {
                const w = weeks[items[0].dataIndex];
                const lines = [];
                if (w.casos_analizados) lines.push(`Casos analizados: ${formatNumber(w.casos_analizados)}`);
                lines.push(`Grupo etario clave: ${w.grupo_etario_clave}`);
                if (w.hito) lines.push(`Hito: ${w.hito}`);
                return lines;
              }
            }
          },
          annotation: {
            annotations: {
              rebroteBox: {
                type: "box",
                xMin: 6.5,
                xMax: 10.4,
                backgroundColor: t.isDark ? "rgba(220, 38, 38, 0.10)" : "rgba(220, 38, 38, 0.06)",
                borderWidth: 0,
                label: {
                  display: true,
                  content: "Rebrote SE 47–50",
                  position: { x: "center", y: "start" },
                  yAdjust: 6,
                  color: "#DC2626",
                  font: { family: "JetBrains Mono", size: 10, weight: "600" }
                }
              },
              peakLine: {
                type: "line",
                yScaleID: "yPct",
                yMin: 56.1,
                yMax: 56.1,
                borderColor: t.muted,
                borderDash: [4, 4],
                borderWidth: 1,
                label: {
                  display: true,
                  content: "Peak 56,1% (SE 33)",
                  position: "center",
                  yAdjust: -10,
                  backgroundColor: "transparent",
                  color: t.muted,
                  font: { family: "JetBrains Mono", size: 10 }
                }
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 } }
          },
          yPct: {
            type: "linear",
            position: "left",
            min: 0,
            max: 65,
            title: { display: true, text: "Positividad (%)", color: t.muted, font: { size: 11, weight: "600" } },
            grid: { color: t.grid },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 }, callback: v => `${v}%` }
          },
          yCount: {
            type: "linear",
            position: "right",
            min: 0,
            max: 3500,
            title: { display: true, text: "Virus confirmados (n)", color: t.muted, font: { size: 11, weight: "600" } },
            grid: { drawOnChartArea: false },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 } }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     ACTO 1B: Zoom SE 47 -> SE 50
     ------------------------------------------------------------------------ */
  function renderZoomChart(data, selectedViruses, chartType) {
    destroyIfExists("zoom");
    const canvas = document.getElementById("chart-zoom");
    if (!canvas) return;
    const t = getThemeTokens();
    const zoomWeeks = data.isp_semanal.filter(w => w.se >= 47 && w.se <= 50);
    const labels = zoomWeeks.map(w => w.etiqueta);

    const datasets = selectedViruses.map(virus => {
      const color = window.PATHOGEN_COLORS[virus] || "#94A3B8";
      return {
        label: virus,
        data: zoomWeeks.map(w => (w.virus[virus] ? w.virus[virus].pct : null)),
        borderColor: color,
        backgroundColor: chartType === "bar" ? color : color,
        borderWidth: chartType === "line" ? 2.6 : 0,
        pointRadius: 4.5,
        pointHoverRadius: 6.5,
        tension: 0.2,
        spanGaps: false
      };
    });

    instances.zoom = new Chart(canvas, {
      type: chartType,
      data: { labels, datasets },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 12, right: 12 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: t.tooltipBg,
            borderColor: t.tooltipBorder,
            borderWidth: 1,
            padding: 12,
            callbacks: {
              label: ctx => {
                const val = ctx.raw;
                if (val === null || val === undefined) return `${ctx.dataset.label}: No desglosado en informe`;
                const w = zoomWeeks[ctx.dataIndex];
                const n = w.virus[ctx.dataset.label]?.n;
                return `${ctx.dataset.label}: ${formatPct(val)} (${formatNumber(n)} det.)`;
              }
            }
          }
        },
        scales: {
          x: {
            stacked: chartType === "bar",
            grid: { display: false },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 } }
          },
          y: {
            stacked: chartType === "bar",
            min: 0,
            max: chartType === "bar" ? 105 : 42,
            grid: { color: t.grid },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 }, callback: v => `${v}%` }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     ACTO 2: Brecha Semanal (SE 50) vs Acumulado Anual (SE 01–50)
     ------------------------------------------------------------------------ */
  function renderGapChart(data, sortBy) {
    destroyIfExists("gap");
    const canvas = document.getElementById("chart-gap");
    if (!canvas) return;
    const t = getThemeTokens();
    const se50 = data.isp_semanal.find(w => w.se === 50);
    const accum = data.isp_acumulado_se01_50;

    let rows = Object.keys(accum).map(virus => {
      const se50Pct = se50?.virus[virus]?.pct ?? 0;
      const accPct = accum[virus];
      return {
        virus,
        se50Pct,
        accPct,
        diff: Number((se50Pct - accPct).toFixed(1))
      };
    });

    if (sortBy === "se50") {
      rows.sort((a, b) => b.se50Pct - a.se50Pct);
    } else if (sortBy === "accum") {
      rows.sort((a, b) => b.accPct - a.accPct);
    } else {
      rows.sort((a, b) => b.diff - a.diff);
    }

    instances.gap = new Chart(canvas, {
      type: "bar",
      data: {
        labels: rows.map(r => r.virus),
        datasets: [
          {
            label: "Corte SE 50 (%)",
            data: rows.map(r => r.se50Pct),
            backgroundColor: rows.map(r => window.PATHOGEN_COLORS[r.virus] || "#94A3B8"),
            borderRadius: 4,
            barPercentage: 0.78
          },
          {
            label: "Acumulado SE 01–50 (%)",
            data: rows.map(r => r.accPct),
            backgroundColor: t.isDark ? "rgba(148, 163, 184, 0.35)" : "rgba(148, 163, 184, 0.48)",
            borderRadius: 4,
            barPercentage: 0.78
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: { color: t.text, font: { family: "Inter", size: 12, weight: "600" }, boxWidth: 12 }
          },
          tooltip: {
            backgroundColor: t.tooltipBg,
            padding: 12,
            callbacks: {
              afterBody: items => {
                const r = rows[items[0].dataIndex];
                const sign = r.diff > 0 ? "+" : "";
                return `Brecha SE 50 vs. Acumulado: ${sign}${r.diff.toFixed(1).replace(".", ",")} pp`;
              }
            }
          }
        },
        scales: {
          x: {
            min: 0,
            max: 42,
            grid: { color: t.grid },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 }, callback: v => `${v}%` }
          },
          y: {
            grid: { display: false },
            ticks: { color: t.text, font: { family: "Inter", size: 12, weight: "600" } }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     ACTO 2B: Gráfico divergente interanual (SE 50 2025 vs 2026)
     ------------------------------------------------------------------------ */
  function renderYoyChart(data) {
    destroyIfExists("yoy");
    const canvas = document.getElementById("chart-yoy");
    if (!canvas) return;
    const d25 = data.isp_se50_2025;
    const d26 = data.isp_semanal.find(w => w.se === 50);
    if (!d25 || !d26) return;
    const t = getThemeTokens();

    const viruses = Object.keys(d25.virus).map(v => {
      const n25 = d25.virus[v]?.n ?? 0;
      const n26 = d26.virus[v]?.n ?? 0;
      const pct = n25 > 0 ? Number((((n26 - n25) / n25) * 100).toFixed(1)) : 0;
      return { virus: v, n25, n26, pct };
    }).sort((a, b) => b.pct - a.pct);

    instances.yoy = new Chart(canvas, {
      type: "bar",
      data: {
        labels: viruses.map(r => r.virus),
        datasets: [
          {
            label: "Variación interanual (%)",
            data: viruses.map(r => r.pct),
            backgroundColor: viruses.map(r => (r.pct >= 0 ? "rgba(220, 38, 38, 0.85)" : "rgba(13, 148, 136, 0.85)")),
            borderRadius: 5,
            barThickness: 20
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        layout: { padding: { left: 6, right: 16 } },
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: t.tooltipBg,
            padding: 12,
            callbacks: {
              label: ctx => {
                const r = viruses[ctx.dataIndex];
                const sign = r.pct >= 0 ? "+" : "";
                return `${sign}${r.pct.toFixed(1).replace(".", ",")}% (${formatNumber(r.n25)} en 2025 → ${formatNumber(r.n26)} en 2026)`;
              }
            }
          },
          annotation: {
            annotations: {
              zeroLine: {
                type: "line",
                xMin: 0,
                xMax: 0,
                borderColor: t.text,
                borderWidth: 1.4
              }
            }
          }
        },
        scales: {
          x: {
            grid: { color: t.grid },
            ticks: {
              color: t.muted,
              font: { family: "JetBrains Mono", size: 11 },
              callback: v => `${v > 0 ? "+" : ""}${v}%`
            }
          },
          y: {
            grid: { display: false },
            ticks: { color: t.text, font: { family: "Inter", size: 12, weight: "600" } }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     ACTO 3: Cobertura Vacunal Minsal (Agosto 2026) vs Meta 85%
     ------------------------------------------------------------------------ */
  function renderVaccineChart(data, focusGroup) {
    destroyIfExists("vaccine");
    const canvas = document.getElementById("chart-vaccine");
    if (!canvas) return;
    const t = getThemeTokens();
    const v = data.vacunacion_minsal_2026;

    const labels = [
      ["Nirsevimab VRS", "(Total)"],
      ["Influenza", "Nacional"],
      ["Influenza", "Niños 6m–5a"],
      ["Influenza", "Mayores 60 años"]
    ];
    const values = [
      v.nirsevimab_vrs_total_pct,
      v.influenza_nacional_pct,
      v.influenza_ninos_6m_5a_pct,
      v.influenza_mayores_60_pct
    ];
    const baseColors = ["#2563EB", "#475569", "#D97706", "#DC2626"];
    const dimColor = t.isDark ? "rgba(148, 163, 184, 0.2)" : "rgba(148, 163, 184, 0.28)";
    const colors = baseColors.map((c, idx) => {
      if (focusGroup === "nirsevimab" && idx !== 0) return dimColor;
      if (focusGroup === "mayores" && idx !== 3) return dimColor;
      return c;
    });

    instances.vaccine = new Chart(canvas, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Cobertura (%)",
            data: values,
            backgroundColor: colors,
            borderRadius: 6,
            barThickness: 28
          }
        ]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: t.tooltipBg,
            padding: 12,
            callbacks: {
              label: ctx => `Cobertura: ${formatPct(ctx.raw)} (Meta Minsal: 85,0%)`
            }
          },
          annotation: {
            annotations: {
              meta85: {
                type: "line",
                xMin: 85,
                xMax: 85,
                borderColor: t.text,
                borderDash: [5, 5],
                borderWidth: 1.8,
                label: {
                  display: true,
                  content: "Meta 85%",
                  position: "end",
                  backgroundColor: t.text,
                  color: t.isDark ? "#0B1120" : "#FFFFFF",
                  font: { family: "JetBrains Mono", size: 10, weight: "700" },
                  padding: 4
                }
              }
            }
          }
        },
        scales: {
          x: {
            min: 0,
            max: 105,
            grid: { color: t.grid },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 }, callback: v => `${v}%` }
          },
          y: {
            grid: { display: false },
            ticks: { color: t.text, font: { family: "Inter", size: 12, weight: "600" } }
          }
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     MÓDULO EXTRA: Cruce DEIS Urgencias vs Positividad ISP
     ------------------------------------------------------------------------ */
  function renderDeisChart(deisRows, ispWeekly) {
    destroyIfExists("deis");
    const canvas = document.getElementById("chart-deis");
    if (!canvas) return;
    const t = getThemeTokens();

    const ispMap = new Map(ispWeekly.map(w => [w.se, w.positividad_pct]));
    const labels = deisRows.map(r => `SE ${String(r.se).padStart(2, "0")}`);

    instances.deis = new Chart(canvas, {
      data: {
        labels,
        datasets: [
          {
            type: "line",
            label: "IRA Alta (DEIS)",
            data: deisRows.map(r => r["IRA Alta"] ?? null),
            borderColor: "#475569",
            borderWidth: 2,
            pointRadius: 2.5,
            tension: 0.25,
            yAxisID: "yUrg"
          },
          {
            type: "line",
            label: "Bronquitis/Bronquiolitis (DEIS)",
            data: deisRows.map(r => r["Bronquitis/Bronquiolitis"] ?? null),
            borderColor: "#2563EB",
            borderWidth: 2,
            pointRadius: 2.5,
            tension: 0.25,
            yAxisID: "yUrg"
          },
          {
            type: "line",
            label: "Neumonía (DEIS)",
            data: deisRows.map(r => r["Neumonía"] ?? null),
            borderColor: "#D97706",
            borderWidth: 2,
            pointRadius: 2.5,
            tension: 0.25,
            yAxisID: "yUrg"
          },
          {
            type: "line",
            label: "Influenza (DEIS)",
            data: deisRows.map(r => r["Influenza"] ?? null),
            borderColor: "#DC2626",
            borderWidth: 2.4,
            pointRadius: 3,
            tension: 0.25,
            yAxisID: "yUrg"
          },
          {
            type: "line",
            label: "Positividad ISP (%)",
            data: deisRows.map(r => (ispMap.has(Number(r.se)) ? ispMap.get(Number(r.se)) : null)),
            borderColor: "#0D9488",
            borderDash: [5, 4],
            borderWidth: 2.5,
            pointRadius: 4.5,
            spanGaps: false,
            yAxisID: "yPos"
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
          legend: {
            position: "top",
            align: "start",
            labels: { color: t.text, font: { family: "Inter", size: 11, weight: "600" }, boxWidth: 12 }
          },
          tooltip: { backgroundColor: t.tooltipBg, padding: 12 }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 } }
          },
          yUrg: {
            type: "linear",
            position: "left",
            title: { display: true, text: "Atenciones de urgencia (n)", color: t.muted, font: { size: 11, weight: "600" } },
            grid: { color: t.grid },
            ticks: { color: t.muted, font: { family: "JetBrains Mono", size: 11 } }
          },
          yPos: {
            type: "linear",
            position: "right",
            min: 0,
            max: 70,
            title: { display: true, text: "Positividad ISP (%)", color: "#0D9488", font: { size: 11, weight: "600" } },
            grid: { drawOnChartArea: false },
            ticks: { color: "#0D9488", font: { family: "JetBrains Mono", size: 11 }, callback: v => `${v}%` }
          }
        }
      }
    });
  }

  return {
    renderAnnualChart,
    renderZoomChart,
    renderGapChart,
    renderYoyChart,
    renderVaccineChart,
    renderDeisChart
  };
})();
