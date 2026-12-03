/**
 * js/suporte.js
 * Gerencia o Formulário de Suporte Acadêmico (suporte.html):
 * - Validação individual por campo com feedback visual imediato
 * - Simulação de envio gerando número de protocolo único
 * - Persistência e exibição dos chamados abertos via localStorage
 */

document.addEventListener("DOMContentLoaded", () => {
  const formSuporte = document.getElementById("form-suporte");
  const inputNome = document.getElementById("sup-nome");
  const inputEmail = document.getElementById("sup-email");
  const selectCategoria = document.getElementById("sup-categoria");
  const inputAssunto = document.getElementById("sup-assunto");
  const inputMensagem = document.getElementById("sup-mensagem");
  const feedbackProtocolo = document.getElementById("feedback-protocolo");
  const listaChamadosEl = document.getElementById("lista-chamados");

  if (!formSuporte) return;

  let chamados = lerStorage(LMS_STORAGE_KEYS.CHAMADOS, []);

  function definirErroCampo(inputEl, erroId, mensagem) {
    const erroEl = document.getElementById(erroId);
    if (mensagem) {
      inputEl.classList.add("is-invalid");
      inputEl.classList.remove("is-valid");
      if (erroEl) erroEl.textContent = mensagem;
      return false;
    } else {
      inputEl.classList.remove("is-invalid");
      inputEl.classList.add("is-valid");
      if (erroEl) erroEl.textContent = "";
      return true;
    }
  }

  function validarFormulario() {
    const nomeOk = definirErroCampo(
      inputNome,
      "erro-sup-nome",
      inputNome.value.trim().length < 3 ? "Informe seu nome completo (mínimo 3 caracteres)." : ""
    );

    const emailValor = inputEmail.value.trim();
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailValor);
    const emailOk = definirErroCampo(
      inputEmail,
      "erro-sup-email",
      !emailValido ? "Informe um e-mail institucional válido (ex.: aluno@novaserra.edu.br)." : ""
    );

    const categoriaOk = definirErroCampo(
      selectCategoria,
      "erro-sup-categoria",
      selectCategoria.value === "" ? "Selecione a categoria do atendimento." : ""
    );

    const assuntoOk = definirErroCampo(
      inputAssunto,
      "erro-sup-assunto",
      inputAssunto.value.trim().length < 5 ? "Informe um assunto com pelo menos 5 caracteres." : ""
    );

    const mensagemOk = definirErroCampo(
      inputMensagem,
      "erro-sup-mensagem",
      inputMensagem.value.trim().length < 15
        ? "Descreva sua solicitação com pelo menos 15 caracteres."
        : ""
    );

    return nomeOk && emailOk && categoriaOk && assuntoOk && mensagemOk;
  }

  function renderizarChamados() {
    if (!listaChamadosEl) return;

    if (chamados.length === 0) {
      listaChamadosEl.innerHTML =
        '<li class="todo-item"><div class="todo-meta"><strong>Nenhum chamado aberto até o momento.</strong><span>Utilize o formulário acima para registrar uma solicitação.</span></div></li>';
      return;
    }

    listaChamadosEl.innerHTML = "";
    chamados.forEach((chamado) => {
      const li = document.createElement("li");
      li.className = "todo-item";
      li.innerHTML = `
        <div class="todo-meta">
          <div><span class="badge badge-success">Protocolo ${chamado.protocolo}</span> <strong>${chamado.assunto}</strong></div>
          <span>Categoria: ${chamado.categoria} • Aberto em ${chamado.data}</span>
        </div>
        <span class="badge badge-warning">Em análise</span>
      `;
      listaChamadosEl.appendChild(li);
    });
  }

  // Validação dinâmica ao sair de cada campo (blur)
  [inputNome, inputEmail, selectCategoria, inputAssunto, inputMensagem].forEach((campo) => {
    campo.addEventListener("blur", validarFormulario);
  });

  formSuporte.addEventListener("submit", (evento) => {
    evento.preventDefault();

    if (!validarFormulario()) {
      feedbackProtocolo.className = "alert-box alert-danger";
      feedbackProtocolo.textContent = "Corrija os campos destacados em vermelho antes de enviar.";
      feedbackProtocolo.classList.remove("hidden");
      return;
    }

    // Gera número de protocolo aleatório no padrão FNS-2026-XXXXX
    const numeroAleatorio = Math.floor(10000 + Math.random() * 90000);
    const protocoloGerado = `FNS-2026-${numeroAleatorio}`;
    const agora = new Date().toLocaleString("pt-BR");

    const novoChamado = {
      protocolo: protocoloGerado,
      nome: inputNome.value.trim(),
      email: inputEmail.value.trim(),
      categoria: selectCategoria.value,
      assunto: inputAssunto.value.trim(),
      data: agora
    };

    chamados.unshift(novoChamado);
    salvarStorage(LMS_STORAGE_KEYS.CHAMADOS, chamados);

    feedbackProtocolo.className = "alert-box alert-success";
    feedbackProtocolo.innerHTML = `
      Solicitação enviada com sucesso! Número de protocolo gerado: <strong>${protocoloGerado}</strong>.<br>
      Uma cópia foi registrada no seu histórico abaixo.
    `;
    feedbackProtocolo.classList.remove("hidden");

    formSuporte.reset();
    [inputNome, inputEmail, selectCategoria, inputAssunto, inputMensagem].forEach((c) => {
      c.classList.remove("is-valid", "is-invalid");
    });

    renderizarChamados();
  });

  renderizarChamados();
});
