/**
 * js/painel.js
 * Script específico do Painel do Aluno (index.html).
 * Renderiza indicadores dinâmicos, próximas entregas e dois gráficos interativos
 * utilizando a biblioteca Chart.js.
 */

document.addEventListener("DOMContentLoaded", () => {
  const listaTarefasEl = document.getElementById("painel-todo-list");
  const kpiCursosEl = document.getElementById("kpi-cursos");
  const kpiMediaEl = document.getElementById("kpi-media");
  const kpiTarefasEl = document.getElementById("kpi-tarefas");
  const canvasProgresso = document.getElementById("graficoProgresso");
  const canvasNotas = document.getElementById("graficoEvolucaoNotas");

  // Carrega dados persistidos ou iniciais
  const tarefas = lerStorage(LMS_STORAGE_KEYS.TAREFAS, TAREFAS_INICIAIS);
  const notas = lerStorage(LMS_STORAGE_KEYS.NOTAS, NOTAS_INICIAIS);

  // Atualiza KPIs do painel
  if (kpiCursosEl) {
    kpiCursosEl.textContent = String(CURSOS_INICIAIS.length);
  }

  if (kpiTarefasEl) {
    const pendentes = tarefas.filter((t) => !t.concluida).length;
    kpiTarefasEl.textContent = String(pendentes);
  }

  if (kpiMediaEl) {
    const notasComMedia = notas.filter((n) => n.ga !== null && n.gb !== null);
    if (notasComMedia.length > 0) {
      const soma = notasComMedia.reduce((acc, item) => acc + (item.ga + item.gb * 2) / 3, 0);
      kpiMediaEl.textContent = (soma / notasComMedia.length).toFixed(1).replace(".", ",");
    } else {
      kpiMediaEl.textContent = "7,9";
    }
  }

  // Renderiza próximas entregas pendentes no Painel
  if (listaTarefasEl) {
    const pendentes = tarefas.filter((t) => !t.concluida);
    listaTarefasEl.innerHTML = "";

    if (pendentes.length === 0) {
      listaTarefasEl.innerHTML =
        '<li class="todo-item completed"><div class="todo-meta"><strong>Nenhuma entrega pendente!</strong><span>Todas as atividades foram concluídas.</span></div></li>';
    } else {
      pendentes.forEach((tarefa) => {
        const li = document.createElement("li");
        li.className = `todo-item ${tarefa.urgente ? "urgent" : ""}`;
        li.innerHTML = `
          <div class="todo-meta">
            <strong>${tarefa.titulo}</strong>
            <span>${tarefa.disciplina} • ${tarefa.prazo}</span>
          </div>
          <a href="tarefas.html" class="btn btn-primary">Entregar</a>
        `;
        listaTarefasEl.appendChild(li);
      });
    }
  }

  // -------------------------------------------------------------------------
  // Integração com a biblioteca Chart.js
  // -------------------------------------------------------------------------
  let chartProgressoInstance = null;
  let chartNotasInstance = null;

  function obterCorTextoGrafico() {
    return document.documentElement.getAttribute("data-theme") === "dark" ? "#e2e8f0" : "#334155";
  }

  function renderizarGraficos() {
    if (typeof Chart === "undefined") {
      console.warn("Biblioteca Chart.js não carregada.");
      return;
    }

    const corTexto = obterCorTextoGrafico();

    // Gráfico 1: Progresso de conclusão por disciplina (Barras Horizontais)
    if (canvasProgresso) {
      if (chartProgressoInstance) {
        chartProgressoInstance.destroy();
      }

      chartProgressoInstance = new Chart(canvasProgresso, {
        type: "bar",
        data: {
          labels: CURSOS_INICIAIS.map((c) => c.codigo),
          datasets: [
            {
              label: "Conclusão (%)",
              data: CURSOS_INICIAIS.map((c) => c.progresso),
              backgroundColor: ["#0d6efd", "#198754", "#dc3545", "#6f42c1", "#0dcaf0"],
              borderRadius: 6
            }
          ]
        },
        options: {
          indexAxis: "y",
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            x: {
              min: 0,
              max: 100,
              ticks: { color: corTexto }
            },
            y: {
              ticks: { color: corTexto }
            }
          },
          plugins: {
            legend: {
              labels: { color: corTexto }
            }
          }
        }
      });
    }

    // Gráfico 2: Evolução das notas parciais no semestre (Linha)
    if (canvasNotas) {
      if (chartNotasInstance) {
        chartNotasInstance.destroy();
      }

      chartNotasInstance = new Chart(canvasNotas, {
        type: "line",
        data: {
          labels: ["Mês 1 (Diagnóstica)", "Mês 2 (Parcial GA)", "Mês 3 (Simulado)", "Mês 4 (Atual)"],
          datasets: [
            {
              label: "Média Geral do Aluno",
              data: [6.8, 7.4, 7.9, 8.3],
              borderColor: "#0d6efd",
              backgroundColor: "rgba(13, 110, 253, 0.18)",
              tension: 0.35,
              fill: true,
              pointRadius: 5
            },
            {
              label: "Média Institucional (7,0)",
              data: [7.0, 7.0, 7.0, 7.0],
              borderColor: "#198754",
              borderDash: [6, 6],
              pointRadius: 0,
              fill: false
            }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              min: 0,
              max: 10,
              ticks: { color: corTexto }
            },
            x: {
              ticks: { color: corTexto }
            }
          },
          plugins: {
            legend: {
              labels: { color: corTexto }
            }
          }
        }
      });
    }
  }

  renderizarGraficos();

  // Atualiza cores dos gráficos quando o usuário alterna entre modo claro e escuro
  document.addEventListener("temaAlterado", renderizarGraficos);
});
