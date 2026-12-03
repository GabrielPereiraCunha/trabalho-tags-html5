/**
 * js/layout.js
 * Controla os comportamentos globais presentes em todas as páginas:
 * 1. Alternância de tema Claro / Escuro com persistência em localStorage.
 * 2. Recolhimento/expansão da barra lateral no desktop (deslocando o conteúdo sem sobrepor).
 * 3. Menu responsivo (hambúrguer) ativado por evento de clique no celular.
 */

document.addEventListener("DOMContentLoaded", () => {
  const htmlEl = document.documentElement;
  const containerEl = document.querySelector(".lms-container");
  const sidebarEl = document.getElementById("sidebar");
  const btnSidebarDesktop = document.getElementById("btn-toggle-sidebar");
  const btnMenuMobile = document.getElementById("btn-mobile-menu");
  const btnTema = document.getElementById("btn-toggle-theme");

  // -------------------------------------------------------------------------
  // 1. Modo Claro / Escuro com persistência via localStorage
  // -------------------------------------------------------------------------
  function aplicarTema(tema) {
    if (tema === "dark") {
      htmlEl.setAttribute("data-theme", "dark");
      if (btnTema) {
        btnTema.textContent = "☀️ Modo Claro";
        btnTema.setAttribute("aria-pressed", "true");
      }
    } else {
      htmlEl.removeAttribute("data-theme");
      if (btnTema) {
        btnTema.textContent = "🌙 Modo Escuro";
        btnTema.setAttribute("aria-pressed", "false");
      }
    }
  }

  const temaSalvo = localStorage.getItem(LMS_STORAGE_KEYS.TEMA) || "light";
  aplicarTema(temaSalvo);

  if (btnTema) {
    btnTema.addEventListener("click", () => {
      const temaAtual = htmlEl.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const proximoTema = temaAtual === "dark" ? "light" : "dark";
      localStorage.setItem(LMS_STORAGE_KEYS.TEMA, proximoTema);
      aplicarTema(proximoTema);

      // Dispara evento customizado para que gráficos (Chart.js) atualizem cores se necessário
      document.dispatchEvent(new CustomEvent("temaAlterado", { detail: { tema: proximoTema } }));
    });
  }

  // -------------------------------------------------------------------------
  // 2. Correção da Barra Lateral no Desktop (desloca o conteúdo sem sobrepor)
  // -------------------------------------------------------------------------
  if (containerEl && btnSidebarDesktop) {
    const sidebarRecolhida = localStorage.getItem(LMS_STORAGE_KEYS.SIDEBAR) === "true";
    if (sidebarRecolhida) {
      containerEl.classList.add("sidebar-collapsed");
      btnSidebarDesktop.setAttribute("aria-expanded", "false");
    }

    btnSidebarDesktop.addEventListener("click", () => {
      const recolhida = containerEl.classList.toggle("sidebar-collapsed");
      btnSidebarDesktop.setAttribute("aria-expanded", String(!recolhida));
      localStorage.setItem(LMS_STORAGE_KEYS.SIDEBAR, String(recolhida));
    });
  }

  // -------------------------------------------------------------------------
  // 3. Menu Responsivo (Hambúrguer) no Celular
  // -------------------------------------------------------------------------
  if (btnMenuMobile && sidebarEl) {
    btnMenuMobile.addEventListener("click", (evento) => {
      evento.stopPropagation();
      const aberto = sidebarEl.classList.toggle("mobile-open");
      btnMenuMobile.setAttribute("aria-expanded", String(aberto));
    });

    // Fecha o menu mobile ao clicar fora da barra lateral
    document.addEventListener("click", (evento) => {
      if (
        sidebarEl.classList.contains("mobile-open") &&
        !sidebarEl.contains(evento.target) &&
        evento.target !== btnMenuMobile
      ) {
        sidebarEl.classList.remove("mobile-open");
        btnMenuMobile.setAttribute("aria-expanded", "false");
      }
    });
  }
});
