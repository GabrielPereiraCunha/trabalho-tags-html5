/**
 * js/tarefas.js
 * Gerencia a página de Tarefas (tarefas.html):
 * - Filtro por status (Todas, Pendentes, Concluídas)
 * - Criação de novas tarefas acadêmicas com persistência em localStorage
 * - Diálogo (modal) de entrega de atividade com validação
 */

document.addEventListener("DOMContentLoaded", () => {
  const listaEl = document.getElementById("lista-tarefas-completa");
  const botoesFiltro = document.querySelectorAll("[data-filtro-tarefa]");
  const formNovaTarefa = document.getElementById("form-nova-tarefa");
  const inputTituloTarefa = document.getElementById("nova-tarefa-titulo");
  const selectDisciplina = document.getElementById("nova-tarefa-disciplina");
  const erroNovaTarefa = document.getElementById("erro-nova-tarefa");

  const modalEntrega = document.getElementById("modal-entrega");
  const modalEntregaTitulo = document.getElementById("modal-entrega-titulo");
  const formEntrega = document.getElementById("form-entrega-atividade");
  const inputArquivoEntrega = document.getElementById("arquivo-entrega");
  const erroEntrega = document.getElementById("erro-arquivo-entrega");
  const btnCancelarEntrega = document.getElementById("btn-cancelar-entrega");

  if (!listaEl) return;

  let tarefas = lerStorage(LMS_STORAGE_KEYS.TAREFAS, TAREFAS_INICIAIS);
  let filtroAtual = "todas";
  let tarefaEmEntregaId = null;

  function renderizarTarefas() {
    const filtradas = tarefas.filter((t) => {
      if (filtroAtual === "pendentes") return !t.concluida;
      if (filtroAtual === "concluidas") return t.concluida;
      return true;
    });

    listaEl.innerHTML = "";

    if (filtradas.length === 0) {
      listaEl.innerHTML =
        '<li class="todo-item"><div class="todo-meta"><strong>Nenhuma tarefa nesta categoria.</strong></div></li>';
      return;
    }

    filtradas.forEach((tarefa) => {
      const li = document.createElement("li");
      li.className = `todo-item ${tarefa.concluida ? "completed" : tarefa.urgente ? "urgent" : ""}`;

      const badgeHtml = tarefa.concluida
        ? '<span class="badge badge-success">Entregue</span>'
        : tarefa.urgente
          ? '<span class="badge badge-danger">Urgente</span>'
          : '<span class="badge badge-warning">Pendente</span>';

      const acaoHtml = tarefa.concluida
        ? `<span style="font-size:0.84rem; color: var(--text-muted);">Arquivo: ${tarefa.arquivoEnviado || "enviado"}</span>`
        : `<button type="button" class="btn btn-primary btn-abrir-entrega" data-id="${tarefa.id}">Enviar Entrega</button>`;

      li.innerHTML = `
        <div class="todo-meta">
          <div>${badgeHtml} <strong>${tarefa.titulo}</strong></div>
          <span>${tarefa.disciplina} • ${tarefa.prazo}</span>
        </div>
        <div>${acaoHtml}</div>
      `;
      listaEl.appendChild(li);
    });
  }

  // Filtros por status
  botoesFiltro.forEach((botao) => {
    botao.addEventListener("click", () => {
      botoesFiltro.forEach((b) => b.classList.remove("active"));
      botao.classList.add("active");
      filtroAtual = botao.getAttribute("data-filtro-tarefa");
      renderizarTarefas();
    });
  });

  // Cadastro de nova tarefa pessoal
  if (formNovaTarefa) {
    formNovaTarefa.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const titulo = inputTituloTarefa.value.trim();

      if (titulo.length < 4) {
        erroNovaTarefa.textContent = "Informe uma descrição com pelo menos 4 caracteres.";
        inputTituloTarefa.classList.add("is-invalid");
        return;
      }

      erroNovaTarefa.textContent = "";
      inputTituloTarefa.classList.remove("is-invalid");

      const nova = {
        id: Date.now(),
        titulo: titulo,
        disciplina: selectDisciplina.value,
        prazo: "Prazo definido pelo aluno",
        urgente: false,
        concluida: false,
        arquivoEnviado: ""
      };

      tarefas.unshift(nova);
      salvarStorage(LMS_STORAGE_KEYS.TAREFAS, tarefas);
      inputTituloTarefa.value = "";
      renderizarTarefas();
    });
  }

  // Abre modal de entrega ao clicar em "Enviar Entrega"
  listaEl.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".btn-abrir-entrega");
    if (!botao || !modalEntrega) return;

    tarefaEmEntregaId = Number(botao.getAttribute("data-id"));
    const tarefa = tarefas.find((t) => t.id === tarefaEmEntregaId);
    if (!tarefa) return;

    modalEntregaTitulo.textContent = `Entregar: ${tarefa.titulo}`;
    inputArquivoEntrega.value = "";
    erroEntrega.textContent = "";
    modalEntrega.classList.remove("hidden");
  });

  // Confirma envio da atividade no modal
  if (formEntrega) {
    formEntrega.addEventListener("submit", (evento) => {
      evento.preventDefault();
      const nomeArquivo = inputArquivoEntrega.value.trim();

      if (!nomeArquivo) {
        erroEntrega.textContent = "Informe o nome do arquivo ou link do repositório para entrega.";
        inputArquivoEntrega.classList.add("is-invalid");
        return;
      }

      erroEntrega.textContent = "";
      inputArquivoEntrega.classList.remove("is-invalid");

      tarefas = tarefas.map((t) => {
        if (t.id === tarefaEmEntregaId) {
          return {
            ...t,
            concluida: true,
            prazo: "Entregue agora",
            arquivoEnviado: nomeArquivo
          };
        }
        return t;
      });

      salvarStorage(LMS_STORAGE_KEYS.TAREFAS, tarefas);
      modalEntrega.classList.add("hidden");
      renderizarTarefas();
    });
  }

  if (btnCancelarEntrega && modalEntrega) {
    btnCancelarEntrega.addEventListener("click", () => {
      modalEntrega.classList.add("hidden");
    });
  }

  renderizarTarefas();
});
