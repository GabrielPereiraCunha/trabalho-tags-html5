/**
 * js/perfil.js
 * Gerencia a página de Perfil do Aluno (perfil.html) permitindo atualizar
 * telefone e e-mail alternativo com persistência no localStorage.
 */

document.addEventListener("DOMContentLoaded", () => {
  const formPerfil = document.getElementById("form-perfil");
  const inputTelefone = document.getElementById("perfil-telefone");
  const inputEmailAlt = document.getElementById("perfil-email-alt");
  const feedbackEl = document.getElementById("feedback-perfil");

  if (!formPerfil) return;

  const dadosSalvos = lerStorage(LMS_STORAGE_KEYS.PERFIL, {
    telefone: "(54) 99123-4567",
    emailAlt: "gabriel.aluno@gmail.com"
  });

  inputTelefone.value = dadosSalvos.telefone;
  inputEmailAlt.value = dadosSalvos.emailAlt;

  formPerfil.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const telefone = inputTelefone.value.trim();
    const emailAlt = inputEmailAlt.value.trim();

    if (!telefone || !emailAlt.includes("@")) {
      feedbackEl.className = "alert-box alert-danger";
      feedbackEl.textContent = "Preencha um telefone válido e um e-mail contendo '@'.";
      feedbackEl.classList.remove("hidden");
      return;
    }

    salvarStorage(LMS_STORAGE_KEYS.PERFIL, { telefone, emailAlt });
    feedbackEl.className = "alert-box alert-success";
    feedbackEl.textContent = "Dados de contato atualizados e salvos com sucesso!";
    feedbackEl.classList.remove("hidden");
  });
});
