/**
 * js/notas.js
 * Gerencia a página de Boletim e Simulador de Notas (notas.html):
 * - Calcula médias semestrais (Fórmula Institucional: (GA + GB * 2) / 3)
 * - Simula quanto o aluno precisa tirar no Grau B para atingir a média 7,0
 * - Integra gráfico comparativo com Chart.js
 */

document.addEventListener("DOMContentLoaded", () => {
  const tbodyEl = document.getElementById("tabela-notas-body");
  const selectDisciplinaSim = document.getElementById("sim-disciplina");
  const inputNotaGa = document.getElementById("sim-nota-ga");
  const inputMediaAlvo = document.getElementById("sim-media-alvo");
  const formSimulador = document.getElementById("form-simulador-notas");
  const resultadoSimEl = document.getElementById("resultado-simulacao");
  const canvasBoletim = document.getElementById("graficoBoletim");

  if (!tbodyEl) return;

  const notas = lerStorage(LMS_STORAGE_KEYS.NOTAS, NOTAS_INICIAIS);
  let chartBoletimInstance = null;

  /**
   * Calcula a média ponderada institucional (GA peso 1, GB peso 2).
   */
  function calcularMedia(ga, gb) {
    if (ga === null || gb === null) return null;
    return (ga + gb * 2) / 3;
  }

  function renderizarTabelaNotas() {
    tbodyEl.innerHTML = "";

    notas.forEach((item) => {
      const media = calcularMedia(item.ga, item.gb);
      let statusBadge = '<span class="badge badge-warning">Aguardando GB</span>';

      if (media !== null) {
        if (media >= 7.0) {
          statusBadge = '<span class="badge badge-success">Aprovado</span>';
        } else {
          statusBadge = '<span class="badge badge-danger">Exame Final</span>';
        }
      }

      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td><strong>${item.disciplina}</strong></td>
        <td>${item.ga !== null ? item.ga.toFixed(1).replace(".", ",") : "—"}</td>
        <td>${item.gb !== null ? item.gb.toFixed(1).replace(".", ",") : "Pendente"}</td>
        <td><strong>${media !== null ? media.toFixed(2).replace(".", ",") : "—"}</strong></td>
        <td>${statusBadge}</td>
      `;
      tbodyEl.appendChild(tr);
    });
  }

  // Preenche o select do simulador com as disciplinas do boletim
  if (selectDisciplinaSim) {
    notas.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item.id;
      opt.textContent = `${item.disciplina} (GA: ${item.ga.toFixed(1)})`;
      selectDisciplinaSim.appendChild(opt);
    });

    // Ao trocar a disciplina, preenche automaticamente a nota do GA correspondente
    selectDisciplinaSim.addEventListener("change", () => {
      const selecionada = notas.find((n) => n.id === selectDisciplinaSim.value);
      if (selecionada && inputNotaGa) {
        inputNotaGa.value = selecionada.ga.toFixed(1);
      }
    });

    // Inicializa com a primeira disciplina
    if (notas.length > 0 && inputNotaGa) {
      inputNotaGa.value = notas[0].ga.toFixed(1);
    }
  }

  // Cálculo do Simulador: Média = (GA + 2 * GB) / 3  =>  GB = (3 * Média - GA) / 2
  if (formSimulador) {
    formSimulador.addEventListener("submit", (evento) => {
      evento.preventDefault();

      const ga = parseFloat(inputNotaGa.value.replace(",", "."));
      const mediaDesejada = parseFloat(inputMediaAlvo.value.replace(",", "."));

      if (Number.isNaN(ga) || ga < 0 || ga > 10 || Number.isNaN(mediaDesejada) || mediaDesejada < 0 || mediaDesejada > 10) {
        resultadoSimEl.className = "alert-box alert-danger";
        resultadoSimEl.textContent = "Informe notas válidas entre 0,0 e 10,0 para realizar a simulação.";
        resultadoSimEl.classList.remove("hidden");
        return;
      }

      const gbNecessario = (3 * mediaDesejada - ga) / 2;

      if (gbNecessario <= 0) {
        resultadoSimEl.className = "alert-box alert-success";
        resultadoSimEl.innerHTML = `Com <strong>GA = ${ga.toFixed(1)}</strong>, você já atingiu a média desejada (${mediaDesejada.toFixed(1)})!`;
      } else if (gbNecessario <= 10) {
        resultadoSimEl.className = "alert-box alert-info";
        resultadoSimEl.innerHTML = `Para alcançar média <strong>${mediaDesejada.toFixed(1)}</strong> com GA = ${ga.toFixed(1)}, você precisa tirar <strong>${gbNecessario.toFixed(2).replace(".", ",")}</strong> no Grau B.`;
      } else {
        resultadoSimEl.className = "alert-box alert-danger";
        resultadoSimEl.innerHTML = `Nota necessária no Grau B: <strong>${gbNecessario.toFixed(2).replace(".", ",")}</strong> (acima de 10,0). Será necessário realizar o Exame Final.`;
      }

      resultadoSimEl.classList.remove("hidden");
    });
  }

  // Gráfico comparativo de notas com Chart.js
  function renderizarGraficoBoletim() {
    if (typeof Chart === "undefined" || !canvasBoletim) return;

    const corTexto = document.documentElement.getAttribute("data-theme") === "dark" ? "#e2e8f0" : "#334155";

    if (chartBoletimInstance) {
      chartBoletimInstance.destroy();
    }

    chartBoletimInstance = new Chart(canvasBoletim, {
      type: "bar",
      data: {
        labels: notas.map((n) => n.disciplina),
        datasets: [
          {
            label: "Nota GA",
            data: notas.map((n) => n.ga),
            backgroundColor: "#0d6efd",
            borderRadius: 5
          },
          {
            label: "Nota GB",
            data: notas.map((n) => (n.gb !== null ? n.gb : 0)),
            backgroundColor: "#198754",
            borderRadius: 5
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

  renderizarTabelaNotas();
  renderizarGraficoBoletim();
  document.addEventListener("temaAlterado", renderizarGraficoBoletim);
});
