/* ==========================================================================
   AMPARA — acessibilidade (interações)
   Escala de texto, temas, alto contraste, leitura fácil, ouvir página,
   VLibras oficial sob demanda e ajuste da altura da barra.
   ========================================================================== */
(() => {
  "use strict";

  const raiz = document.documentElement;
  const status = document.getElementById("a11y-status");
  const PREFIXO = "a11y:";
  const LIMITES = { min: 0.9, max: 1.5, passo: 0.1 };
  const escuro = window.matchMedia("(prefers-color-scheme: dark)");

  const ler = (chave, padrao) => {
    try {
      return localStorage.getItem(PREFIXO + chave) || padrao;
    } catch (e) {
      return padrao;
    }
  };

  const gravar = (chave, valor) => {
    try {
      localStorage.setItem(PREFIXO + chave, String(valor));
    } catch (e) {
      /* modo privado */
    }
  };

  const numero = (valor) => {
    const n = Number(valor);
    return Number.isFinite(n) ? n : 1;
  };

  const limitar = (n) =>
    Math.min(LIMITES.max, Math.max(LIMITES.min, Math.round(n * 10) / 10));

  const estado = {
    escala: limitar(numero(ler("escala", "1"))),
    tema: ler("tema", "sistema"),
    contraste: ler("contraste", "normal"),
    leitura: ler("leitura", "normal"),
  };

  if (!["claro", "escuro", "sistema"].includes(estado.tema)) estado.tema = "sistema";
  if (!["normal", "alto"].includes(estado.contraste)) estado.contraste = "normal";
  if (!["normal", "facil"].includes(estado.leitura)) estado.leitura = "normal";

  const botao = (acao) => document.querySelector(`[data-a11y="${acao}"]`);

  const anuncia = (msg) => {
    if (!status) return;
    status.textContent = "";
    window.setTimeout(() => {
      status.textContent = msg;
    }, 40);
  };

  /* ---------- Altura da barra (cabeçalho sticky fica abaixo) ---------- */
  const barra = document.querySelector(".a11y-barra");
  const medirBarra = () => {
    if (!barra) return;
    const sticky = window.getComputedStyle(barra).position === "sticky";
    raiz.style.setProperty("--a11y-barra-h", sticky ? `${barra.offsetHeight}px` : "0px");
  };

  if (barra && "ResizeObserver" in window) {
    new ResizeObserver(medirBarra).observe(barra);
  }
  medirBarra();
  window.addEventListener("resize", medirBarra, { passive: true });

  /* ---------- Escala ---------- */
  const aplicaEscala = (anunciar) => {
    raiz.style.setProperty("--a11y-escala", String(estado.escala));
    raiz.setAttribute("data-escala", estado.escala >= 1.3 ? "grande" : "normal");
    const menos = botao("diminuir");
    const mais = botao("aumentar");
    if (menos) menos.disabled = estado.escala <= LIMITES.min;
    if (mais) mais.disabled = estado.escala >= LIMITES.max;
    gravar("escala", estado.escala);
    if (anunciar) {
      anuncia(`Tamanho do texto em ${Math.round(estado.escala * 100)}%.`);
    }
  };

  /* ---------- Tema ---------- */
  const temaResolvido = () =>
    estado.tema === "sistema" ? (escuro.matches ? "escuro" : "claro") : estado.tema;

  const aplicaTema = (anunciar) => {
    const resolvido = temaResolvido();
    raiz.setAttribute("data-tema", resolvido);
    const b = botao("tema");
    if (b) {
      const nomes = { claro: "claro", escuro: "escuro", sistema: "sistema" };
      b.textContent = "Tema";
      b.dataset.temaUi = estado.tema;
      b.setAttribute("aria-label", `Tema ${nomes[estado.tema]}. Alterar tema`);
    }
    gravar("tema", estado.tema);
    if (anunciar) anuncia(`Tema ${estado.tema}.`);
  };

  escuro.addEventListener("change", () => {
    if (estado.tema === "sistema") aplicaTema(false);
  });

  /* ---------- Contraste ---------- */
  const aplicaContraste = (anunciar) => {
    const ativo = estado.contraste === "alto";
    if (ativo) raiz.setAttribute("data-contraste", "alto");
    else raiz.removeAttribute("data-contraste");
    const b = botao("contraste");
    if (b) {
      b.setAttribute("aria-pressed", String(ativo));
      b.textContent = "Contraste";
      b.setAttribute(
        "aria-label",
        `${b.textContent}. ${ativo ? "Desativar" : "Ativar"} alto contraste`
      );
    }
    gravar("contraste", estado.contraste);
    if (anunciar) anuncia(ativo ? "Alto contraste ativado." : "Contraste padrão.");
  };

  /* ---------- Leitura fácil ---------- */
  const aplicaLeitura = (anunciar) => {
    const ativo = estado.leitura === "facil";
    if (ativo) raiz.setAttribute("data-leitura", "facil");
    else raiz.removeAttribute("data-leitura");
    const b = botao("leitura");
    if (b) {
      b.setAttribute("aria-pressed", String(ativo));
      b.textContent = "Leitura";
      b.setAttribute("aria-label", `Leitura. ${ativo ? "Desativar" : "Ativar"} leitura fácil`);
    }
    gravar("leitura", estado.leitura);
    if (anunciar) {
      anuncia(ativo ? "Leitura fácil ativada." : "Leitura padrão.");
    }
  };

  /* ---------- Ouvir página ---------- */
  let fala = null;
  let lendo = false;
  let pausado = false;
  const suportaFala =
    "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

  const textoDaPagina = () => {
    const main = document.querySelector("main") || document.body;
    const partes = [];
    const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, null);
    let no;

    while ((no = walker.nextNode())) {
      const pai = no.parentElement;
      const texto = (no.nodeValue || "").trim();
      if (!pai || !texto) continue;
      if (
        pai.closest(
          'script, style, noscript, [aria-hidden="true"], [hidden], .a11y-barra, .visually-hidden, .sr-only, .assistente, .skip-link'
        )
      ) {
        continue;
      }
      const cs = window.getComputedStyle(pai);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      partes.push(texto);
    }

    return partes.join(". ").replace(/\s+/g, " ").replace(/\.\.+/g, ".").trim();
  };

  const atualizaBotoesFala = () => {
    const ouvir = botao("ouvir");
    const parar = botao("parar");
    if (ouvir) {
      ouvir.disabled = !suportaFala;
      ouvir.textContent = lendo ? (pausado ? "Retomar" : "Pausar") : "Ouvir";
      ouvir.setAttribute(
        "aria-label",
        lendo
          ? pausado
            ? "Retomar leitura da página"
            : "Pausar leitura da página"
          : "Ouvir a página em voz alta"
      );
    }
    if (parar) {
      parar.hidden = !lendo;
      parar.disabled = !lendo;
    }
  };

  const pararFala = (silencioso) => {
    if (!suportaFala) return;
    window.speechSynthesis.cancel();
    lendo = false;
    pausado = false;
    fala = null;
    atualizaBotoesFala();
    if (!silencioso) anuncia("Leitura interrompida.");
  };

  const ouvirPagina = () => {
    if (!suportaFala) {
      anuncia("Seu navegador não oferece leitura em voz alta.");
      return;
    }
    window.speechSynthesis.cancel();
    const texto = textoDaPagina();
    if (!texto) {
      anuncia("Não há texto para ler.");
      return;
    }

    fala = new SpeechSynthesisUtterance(texto);
    fala.lang = "pt-BR";
    fala.rate = 1;
    fala.pitch = 1;

    fala.onstart = () => {
      lendo = true;
      pausado = false;
      atualizaBotoesFala();
      anuncia("Leitura iniciada.");
    };
    fala.onend = () => {
      lendo = false;
      pausado = false;
      fala = null;
      atualizaBotoesFala();
      anuncia("Leitura concluída.");
    };
    fala.onerror = () => {
      lendo = false;
      pausado = false;
      fala = null;
      atualizaBotoesFala();
      anuncia("Não foi possível ler a página.");
    };

    lendo = true;
    atualizaBotoesFala();
    window.speechSynthesis.speak(fala);
  };

  const pausarRetomar = () => {
    if (!suportaFala || !lendo) return;
    if (pausado) {
      window.speechSynthesis.resume();
      pausado = false;
      anuncia("Leitura retomada.");
    } else {
      window.speechSynthesis.pause();
      pausado = true;
      anuncia("Leitura pausada.");
    }
    atualizaBotoesFala();
  };

  /* ---------- VLibras oficial sob demanda ---------- */
  let vlibrasCarregado = false;

  const carregaVLibras = () => {
    const b = botao("vlibras");

    if (document.querySelector("[vw]")) {
      const acesso = document.querySelector("[vw-access-button]");
      if (acesso) acesso.click();
      if (b) {
        b.setAttribute("aria-pressed", "true");
        b.textContent = "Libras";
        b.setAttribute("aria-label", "Libras. Abrir ou fechar o painel do VLibras");
      }
      anuncia("Painel do VLibras aberto ou fechado.");
      return;
    }

    if (vlibrasCarregado) return;
    vlibrasCarregado = true;

    const wrap = document.createElement("div");
    wrap.setAttribute("vw", "");
    wrap.className = "enabled";
    wrap.innerHTML =
      '<div vw-access-button class="active"></div>' +
      '<div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.appendChild(wrap);

    const script = document.createElement("script");
    script.src = "https://vlibras.gov.br/app/vlibras-plugin.js";
    script.async = true;

    script.onload = () => {
      try {
        window.VLibras.Widget("https://vlibras.gov.br/app");
        if (b) {
          b.setAttribute("aria-pressed", "true");
          b.textContent = "Libras";
          b.setAttribute("aria-label", "Libras. Abrir ou fechar o painel do VLibras");
        }
        anuncia("VLibras carregado. Use o botão flutuante para traduzir.");
      } catch (e) {
        vlibrasCarregado = false;
        anuncia("VLibras não pôde ser iniciado.");
      }
    };

    script.onerror = () => {
      vlibrasCarregado = false;
      anuncia("VLibras não carregou. Verifique a conexão com a internet.");
    };

    document.body.appendChild(script);
  };

  /* ---------- Eventos da barra ---------- */
  document.addEventListener("click", (ev) => {
    const alvo = ev.target.closest("[data-a11y]");
    if (!alvo) return;
    const acao = alvo.getAttribute("data-a11y");

    if (acao === "diminuir") {
      estado.escala = limitar(estado.escala - LIMITES.passo);
      aplicaEscala(true);
    } else if (acao === "aumentar") {
      estado.escala = limitar(estado.escala + LIMITES.passo);
      aplicaEscala(true);
    } else if (acao === "tema") {
      estado.tema =
        estado.tema === "claro"
          ? "escuro"
          : estado.tema === "escuro"
            ? "sistema"
            : "claro";
      aplicaTema(true);
    } else if (acao === "contraste") {
      estado.contraste = estado.contraste === "alto" ? "normal" : "alto";
      aplicaContraste(true);
    } else if (acao === "leitura") {
      estado.leitura = estado.leitura === "facil" ? "normal" : "facil";
      aplicaLeitura(true);
    } else if (acao === "ouvir") {
      if (lendo) pausarRetomar();
      else ouvirPagina();
    } else if (acao === "parar") {
      pararFala(false);
    } else if (acao === "vlibras") {
      carregaVLibras();
    }
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible" && lendo) pararFala(true);
  });
  window.addEventListener("pagehide", () => {
    if (lendo) pararFala(true);
  });

  /* ---------- Início ---------- */
  if (!suportaFala) {
    document.querySelectorAll(".a11y-fala").forEach((el) => {
      el.hidden = true;
    });
  } else {
    atualizaBotoesFala();
  }

  aplicaEscala(false);
  aplicaTema(false);
  aplicaContraste(false);
  aplicaLeitura(false);
})();
