/* ==========================================================================
   AMPARA — interações leves
   Menu, header, reveal, magnet, glow/spotlight, filtro de notícias e contato.
   ========================================================================== */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)");

  /* ---------- Header: sombra ao rolar ---------- */
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-stuck", window.scrollY > 6);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menu do celular ---------- */
  const toggle = document.querySelector("[data-nav-toggle]");
  const panel = document.getElementById("menu-mobile");
  if (toggle && panel && header) {
    const firstLink = panel.querySelector("a");

    const closeMenu = (restoreFocus = false) => {
      header.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      panel.hidden = true;
      if (restoreFocus) toggle.focus();
    };

    const openMenu = () => {
      panel.hidden = false;
      header.classList.add("is-open");
      document.body.classList.add("menu-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      if (firstLink) firstLink.focus();
    };

    toggle.addEventListener("click", () => {
      const isOpen = toggle.getAttribute("aria-expanded") === "true";
      if (isOpen) closeMenu();
      else openMenu();
    });

    panel.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => closeMenu());
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.classList.contains("is-open")) {
        closeMenu(true);
      }
    });

    const desktop = window.matchMedia("(min-width: 961px)");
    const onChange = (event) => {
      if (event.matches && header.classList.contains("is-open")) closeMenu();
    };
    if (typeof desktop.addEventListener === "function") {
      desktop.addEventListener("change", onChange);
    }
  }

  /* ---------- Reveal ao rolar ---------- */
  const revealItems = document.querySelectorAll(".reveal");
  if (revealItems.length) {
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      revealItems.forEach((item) => item.classList.add("is-in"));
    } else {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              observer.unobserve(entry.target);
            }
          });
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
      );

      const groups = new Map();
      revealItems.forEach((item) => {
        const parent = item.parentElement;
        const index = groups.get(parent) || 0;
        item.style.setProperty("--d", `${Math.min(index, 4) * 70}ms`);
        groups.set(parent, index + 1);
        observer.observe(item);
      });
    }
  }

  /* ---------- Magnet + glow nos botões ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    document.querySelectorAll("[data-magnet]").forEach((element) => {
      const strength = Number(element.dataset.magnet) || 0.18;
      let frame = null;

      const move = (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * strength;
        const y = (event.clientY - rect.top - rect.height / 2) * strength;
        if (frame) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          element.style.translate = `${Math.max(-9, Math.min(9, x))}px ${Math.max(
            -9,
            Math.min(9, y)
          )}px`;
          element.style.setProperty("--mx", `${event.clientX - rect.left}px`);
          element.style.setProperty("--my", `${event.clientY - rect.top}px`);
        });
      };

      const leave = () => {
        if (frame) cancelAnimationFrame(frame);
        element.style.translate = "";
      };

      element.addEventListener("pointermove", move);
      element.addEventListener("pointerleave", leave);
    });
  }

  /* ---------- Spotlight nas faixas escuras ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    document.querySelectorAll(".spotlight").forEach((section) => {
      section.addEventListener("pointermove", (event) => {
        const rect = section.getBoundingClientRect();
        section.style.setProperty("--mx", `${event.clientX - rect.left}px`);
        section.style.setProperty("--my", `${event.clientY - rect.top}px`);
      });
    });
  }

  /* ---------- Filtro de notícias ---------- */
  const filterBar = document.querySelector("[data-filter-bar]");
  if (filterBar) {
    const buttons = Array.from(filterBar.querySelectorAll("[data-filter]"));
    const cards = Array.from(document.querySelectorAll("[data-type]"));
    const empty = document.querySelector("[data-news-empty]");
    const emptyLabel = empty ? empty.querySelector("[data-empty-label]") : null;

    const apply = (value) => {
      let visible = 0;
      buttons.forEach((button) => {
        button.setAttribute("aria-pressed", String(button.dataset.filter === value));
      });
      cards.forEach((card) => {
        const show = value === "todas" || card.dataset.type === value;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (empty) {
        empty.hidden = visible > 0;
        if (emptyLabel) {
          emptyLabel.textContent = value === "noticia" ? "notícias" : "notas";
        }
      }
    };

    buttons.forEach((button) => {
      button.addEventListener("click", () => apply(button.dataset.filter));
    });
  }

  /* ---------- Formulário de contato (mailto) ---------- */
  const form = document.querySelector("[data-contact-form]");
  if (form) {
    const status = form.querySelector("[data-form-status]");
    const mailbox = form.dataset.mailbox || "";
    const name = form.querySelector("#nome");
    const email = form.querySelector("#email");
    const subject = form.querySelector("#assunto");
    const message = form.querySelector("#mensagem");
    const consent = form.querySelector("#consentimento");

    const validEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

    const setError = (field, hasError) => {
      if (!field) return;
      const error = document.getElementById(`${field.id}-erro`);
      field.setAttribute("aria-invalid", String(hasError));
      if (error) error.hidden = !hasError;
    };

    const validate = () => {
      const checks = [
        [name, name && name.value.trim().length >= 2],
        [email, email && validEmail(email.value.trim())],
        [message, message && message.value.trim().length >= 10],
        [consent, consent && consent.checked],
      ];
      let firstInvalid = null;
      checks.forEach(([field, valid]) => {
        setError(field, !valid);
        if (!valid && !firstInvalid) firstInvalid = field;
      });
      if (firstInvalid) firstInvalid.focus();
      return !firstInvalid;
    };

    [name, email, message, consent].forEach((field) => {
      if (!field) return;
      const clear = () => setError(field, false);
      field.addEventListener("input", clear);
      field.addEventListener("change", clear);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (status) status.textContent = "";
      if (!validate()) return;

      const assunto = subject && subject.value ? subject.value : "Contato pelo site";
      const body = [
        `Nome: ${name.value.trim()}`,
        `E-mail: ${email.value.trim()}`,
        `Assunto: ${assunto}`,
        "",
        message.value.trim(),
      ].join("\n");

      const link = `mailto:${mailbox}?subject=${encodeURIComponent(
        `[Site AMPARA] ${assunto}`
      )}&body=${encodeURIComponent(body)}`;

      window.location.href = link;

      if (status) {
        status.textContent =
          "Abrimos o seu aplicativo de e-mail com a mensagem pronta. Se ele não abrir, escreva para ";
        const mail = document.createElement("a");
        mail.href = `mailto:${mailbox}`;
        mail.textContent = mailbox;
        status.append(mail, ".");
      }
    });
  }

  /* ---------- Dica flutuante (hover e foco) ---------- */
  const dica = document.createElement("div");
  dica.className = "dica-flutuante";
  dica.id = "dica-flutuante";
  dica.setAttribute("role", "tooltip");
  dica.hidden = true;
  document.body.append(dica);

  let alvoDica = null;

  const escondeDica = () => {
    if (!alvoDica) return;
    const original = alvoDica.dataset.dicaOrig || "";
    if (original) alvoDica.setAttribute("aria-describedby", original);
    else alvoDica.removeAttribute("aria-describedby");
    alvoDica = null;
    dica.hidden = true;
    dica.removeAttribute("data-lado");
  };

  const mostraDica = (elemento) => {
    if (!elemento || !elemento.dataset.tip || elemento === alvoDica) return;
    escondeDica();
    alvoDica = elemento;
    dica.textContent = elemento.dataset.tip;
    dica.hidden = false;

    const original = elemento.getAttribute("aria-describedby") || "";
    elemento.dataset.dicaOrig = original;
    elemento.setAttribute(
      "aria-describedby",
      original ? `${original} dica-flutuante` : "dica-flutuante"
    );

    const alvo = elemento.getBoundingClientRect();
    const caixa = dica.getBoundingClientRect();
    let esquerda = alvo.left + alvo.width / 2 - caixa.width / 2;
    esquerda = Math.max(8, Math.min(window.innerWidth - caixa.width - 8, esquerda));
    let topo = alvo.top - caixa.height - 8;
    let lado = "cima";

    if (elemento.closest(".a11y-barra")) {
      topo = alvo.bottom + 8;
      lado = "baixo";
    } else if (topo < 8) {
      topo = alvo.bottom + 8;
      lado = "baixo";
    }

    dica.style.left = `${esquerda}px`;
    dica.style.top = `${topo}px`;
    dica.dataset.lado = lado;
  };

  document.addEventListener("pointerover", (evento) => {
    const alvo = evento.target.closest("[data-tip]");
    if (alvo) mostraDica(alvo);
  });

  document.addEventListener("pointerout", (evento) => {
    const alvo = evento.target.closest("[data-tip]");
    if (alvo && !alvo.contains(evento.relatedTarget)) escondeDica();
  });

  document.addEventListener("focusin", (evento) => {
    const alvo = evento.target.closest("[data-tip]");
    if (alvo) mostraDica(alvo);
  });

  document.addEventListener("focusout", (evento) => {
    const alvo = evento.target.closest("[data-tip]");
    if (alvo && !alvo.contains(evento.relatedTarget)) escondeDica();
  });

  document.addEventListener("click", escondeDica);
  document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape") escondeDica();
  });
  window.addEventListener("scroll", escondeDica, true);
  window.addEventListener("resize", escondeDica, { passive: true });

  /* ---------- Ano do rodapé ---------- */
  document.querySelectorAll("[data-year]").forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });
})();
