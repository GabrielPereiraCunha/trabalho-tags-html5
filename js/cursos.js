/**
 * js/cursos.js
 * Gerencia a página Meus Cursos (cursos.html):
 * - Busca em tempo real por título, código ou professor
 * - Filtro por status (Todos, Em andamento, Concluídos)
 * - Modal interativo com ementa e materiais da disciplina
 */

document.addEventListener("DOMContentLoaded", () => {
  const gridEl = document.getElementById("cursos-grid");
  const inputBusca = document.getElementById("busca-curso");
  const botoesFiltro = document.querySelectorAll("[data-filtro-curso]");
  const contadorEl = document.getElementById("contador-cursos");

  const modalEl = document.getElementById("modal-curso");
  const modalTitulo = document.getElementById("modal-curso-titulo");
  const modalCorpo = document.getElementById("modal-curso-corpo");
  const btnFecharModal = document.getElementById("btn-fechar-modal-curso");

  if (!gridEl) return;

  let filtroStatusAtual = "todos";
  let termoBuscaAtual = "";

  function renderizarCursos() {
    const filtrados = CURSOS_INICIAIS.filter((curso) => {
      const correspondeTexto =
        curso.titulo.toLowerCase().includes(termoBuscaAtual) ||
        curso.professor.toLowerCase().includes(termoBuscaAtual) ||
        curso.codigo.toLowerCase().includes(termoBuscaAtual);

      if (!correspondeTexto) return false;

      if (filtroStatusAtual === "concluidos") {
        return curso.progresso === 100;
      }
      if (filtroStatusAtual === "andamento") {
        return curso.progresso < 100;
      }
      return true;
    });

    if (contadorEl) {
      contadorEl.textContent = `Exibindo ${filtrados.length} de ${CURSOS_INICIAIS.length} disciplinas`;
    }

    gridEl.innerHTML = "";

    if (filtrados.length === 0) {
      gridEl.innerHTML =
        '<div class="panel-box"><p>Nenhuma disciplina encontrada para o filtro informado.</p></div>';
      return;
    }

    filtrados.forEach((curso) => {
      const article = document.createElement("article");
      article.className = "course-card";
      article.innerHTML = `
        <div class="card-image ${curso.corClasse}">
          <span>${curso.codigo} • ${curso.categoria}</span>
        </div>
        <div class="card-content">
          <h3>${curso.titulo}</h3>
          <p class="card-prof">${curso.professor}</p>
          <div class="progress-container">
            <div class="progress-label">
              <span>Progresso</span>
              <strong>${curso.progresso}%</strong>
            </div>
            <progress value="${curso.progresso}" max="100">${curso.progresso}%</progress>
          </div>
          <button type="button" class="btn btn-primary btn-detalhes-curso" data-id="${curso.id}">
            Acessar Ementa e Materiais
          </button>
        </div>
      `;
      gridEl.appendChild(article);
    });
  }

  // Evento de digitação no campo de busca
  if (inputBusca) {
    inputBusca.addEventListener("input", (evento) => {
      termoBuscaAtual = evento.target.value.trim().toLowerCase();
      renderizarCursos();
    });
  }

  // Eventos nos botões de filtro
  botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
      botoesFiltro.forEach((b) => b.classList.remove("active"));
      botao.classList.add("active");
      filtroStatusAtual = botao.getAttribute("data-filtro-curso");
      renderizarCursos();
    });
  });

  // Delegação de clique para abrir o modal de ementa do curso
  gridEl.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".btn-detalhes-curso");
    if (!botao || !modalEl) return;

    const cursoId = botao.getAttribute("data-id");
    const curso = CURSOS_INICIAIS.find((c) => c.id === cursoId);
    if (!curso) return;

    modalTitulo.textContent = `${curso.codigo} — ${curso.titulo}`;
    modalCorpo.innerHTML = `
      <p><strong>Docente responsável:</strong> ${curso.professor}</p>
      <p style="margin-top: 8px;"><strong>Ementa:</strong> ${curso.ementa}</p>
      <p style="margin-top: 8px;"><strong>Progresso atual:</strong> ${curso.progresso}% concluído</p>
      <div class="alert-box alert-info">
        Materiais disponíveis: Plano de Ensino (PDF), Slides das Aulas 01 a 12 e Lista de Exercícios.
      </div>
    `;
    modalEl.classList.remove("hidden");
  });

  if (btnFecharModal && modalEl) {
    btnFecharModal.addEventListener("click", () => {
      modalEl.classList.add("hidden");
    });

    modalEl.addEventListener("click", (evento) => {
      if (evento.target === modalEl) {
        modalEl.classList.add("hidden");
      }
    });
  }

  renderizarCursos();
});
