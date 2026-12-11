/* ==========================================================================
   AMPARA — assistente virtual
   Chatbot determinístico, sem servidor e sem custo. Responde com conteúdo
   do site e sempre oferece o caminho para o atendimento humano.
   ========================================================================== */
(() => {
  "use strict";

  const reduzir = (texto) =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const topicos = [
    {
      chaves: ["atua", "municipio", "cidade", "territorio", "onde"],
      resposta:
        "A AMPARA atua com prioridade em Betim, Juatuba, Igarapé, Mário Campos, Mateus Leme e São Joaquim de Bicas. Esses municípios são áreas prioritárias, não um limite: a luta é em toda a Bacia do Paraopeba e na Represa de Três Marias.",
      links: [{ texto: "Ver territórios", href: "atuacao.html#territorios" }],
    },
    {
      chaves: ["associar", "associado", "participar", "membro", "filiar", "ajudar"],
      resposta:
        "Para se associar ou participar da mobilização, envie uma mensagem pelo formulário de contato. Conte como você quer contribuir.",
      links: [{ texto: "Falar com a AMPARA", href: "contato.html" }],
    },
    {
      chaves: ["reparacao", "integral", "dano", "vale", "crime", "rompimento"],
      resposta:
        "Reparação integral é defender que todos os danos sejam reparados, com participação social e controle popular, com protagonismo de quem vive no território.",
      links: [{ texto: "Entender a atuação", href: "atuacao.html" }],
    },
    {
      chaves: ["acessibilidade", "acessivel", "deficiencia", "pcd", "contraste", "leitura facil"],
      resposta:
        "O site tem barra com A− e A+, tema claro e escuro, alto contraste, leitura fácil, ouvir página, VLibras, busca e este assistente. A declaração explica cada recurso e como reportar uma barreira.",
      links: [{ texto: "Abrir declaração de acessibilidade", href: "acessibilidade.html" }],
    },
    {
      chaves: ["libras", "vlibras", "surdo", "libras"],
      resposta:
        "O VLibras é a tradução automática para Libras do gov.br, carregada pelo botão Libras da barra de acessibilidade. É uma ferramenta de apoio: não substitui intérprete humano em eventos ao vivo, aulas ou audiências.",
      links: [{ texto: "Sobre acessibilidade", href: "acessibilidade.html" }],
    },
    {
      chaves: ["endereco", "sede", "onde fica", "telefone", "contato", "email", "e-mail"],
      resposta:
        "A sede fica na Rua Adail dos Santos Junior, nº 32, Bairro Vale do Sol II, São Joaquim de Bicas/MG. O contato pelo site abre o seu aplicativo de e-mail com a mensagem pronta.",
      links: [{ texto: "Ir para contato", href: "contato.html" }],
    },
    {
      chaves: ["quem", "ampara", "associacao", "missao", "somos"],
      resposta:
        "A AMPARA é uma associação privada sem fins lucrativos das pessoas atingidas pelo rompimento da Barragem da Mina Córrego do Feijão. A missão é fortalecer a autonomia, a organização e os direitos das comunidades da Bacia do Paraopeba.",
      links: [{ texto: "Conhecer a AMPARA", href: "sobre.html" }],
    },
    {
      chaves: ["nome", "amparar", "mutirao", "freire", "esperancar"],
      resposta:
        "Amparar, para a AMPARA, é solidariedade, não caridade: construir redes de apoio e fortalecer autonomias. Mutirão é prática ancestral de organização coletiva, em que cada pessoa contribui com o que sabe e pode. O nome reúne as duas ideias.",
      links: [{ texto: "Ler a história do nome", href: "sobre.html#nome" }],
    },
    {
      chaves: ["noticia", "nota", "publicacao", "imprensa", "pauta"],
      resposta:
        "As notas e notícias da AMPARA ficam na página Notícias e Notas. Para enviar uma pauta ou pedir imprensa, use o formulário de contato.",
      links: [
        { texto: "Ver notícias e notas", href: "noticias.html" },
        { texto: "Enviar pauta", href: "contato.html" },
      ],
    },
    {
      chaves: ["cnpj", "criacao", "dados"],
      resposta:
        "CNPJ 70.521.865/0001-89. Criada em 2026. A sede é em São Joaquim de Bicas, Minas Gerais.",
      links: [{ texto: "Ver dados institucionais", href: "sobre.html#dados" }],
    },
    {
      chaves: ["busca", "buscar", "procurar", "encontrar"],
      resposta:
        "Use a busca no topo do site para procurar páginas, notas e assuntos. A busca funciona no seu navegador e não envia o que você digita para nenhum servidor.",
      links: [{ texto: "Abrir busca", href: "busca.html" }],
    },
  ];

  const sugestoes = [
    "Onde a AMPARA atua?",
    "Como me associar?",
    "O que é reparação integral?",
    "Acessibilidade",
  ];

  const gatilhos = Array.from(document.querySelectorAll("[data-assistente-abrir]"));
  if (!gatilhos.length) return;

  let ultimoGatilho = null;

  const dialogo = document.createElement("dialog");
  dialogo.className = "assistente";
  dialogo.id = "assistente";
  dialogo.setAttribute("aria-labelledby", "assistente-titulo");
  dialogo.setAttribute("aria-describedby", "assistente-descricao");
  dialogo.innerHTML = `
    <div class="assistente__topo">
      <div>
        <h2 id="assistente-titulo">Assistente virtual</h2>
        <p id="assistente-descricao">Respostas prontas sobre a AMPARA. Não substitui atendimento humano.</p>
      </div>
      <button class="assistente__fechar" type="button" data-assistente-fechar aria-label="Fechar assistente" data-tip="Fechar o assistente virtual.">×</button>
    </div>
    <div class="assistente__log" role="log" aria-live="polite" aria-relevant="additions" data-assistente-log></div>
    <div class="assistente__sugestoes" data-assistente-sugestoes></div>
    <form class="assistente__form" data-assistente-form>
      <label for="assistente-campo">Sua pergunta</label>
      <div class="assistente__linha">
        <input id="assistente-campo" name="pergunta" type="text" autocomplete="off" maxlength="300" placeholder="Ex.: como me associar?" required>
        <button class="assistente__enviar" type="submit" data-tip="Enviar sua pergunta ao assistente virtual.">Enviar</button>
      </div>
    </form>
    <p class="assistente__nota">As mensagens ficam apenas nesta página e não são enviadas a um servidor. Para atendimento humano, <a href="contato.html">fale com a AMPARA</a>.</p>
  `;

  const rodape = document.querySelector(".site-footer");
  if (rodape) rodape.before(dialogo);
  else document.body.append(dialogo);

  const log = dialogo.querySelector("[data-assistente-log]");
  const form = dialogo.querySelector("[data-assistente-form]");
  const campo = dialogo.querySelector("#assistente-campo");
  const sugestoesBox = dialogo.querySelector("[data-assistente-sugestoes]");
  const fechar = dialogo.querySelector("[data-assistente-fechar]");

  const adicionaMensagem = (texto, quem, links) => {
    const p = document.createElement("p");
    p.className = `assistente__msg assistente__msg--${quem}`;
    p.append(document.createTextNode(texto));

    if (links && links.length) {
      p.append(document.createTextNode(" "));
      links.forEach((link, indice) => {
        if (indice > 0) p.append(document.createTextNode(" · "));
        const a = document.createElement("a");
        a.href = link.href;
        a.textContent = link.texto;
        p.append(a);
      });
    }

    log.append(p);
    log.scrollTop = log.scrollHeight;
  };

  const responde = (pergunta) => {
    const texto = reduzir(pergunta);
    const achado = topicos.find((topico) =>
      topico.chaves.some((chave) => texto.includes(reduzir(chave)))
    );

    if (achado) {
      adicionaMensagem(achado.resposta, "bot", achado.links);
      return;
    }

    adicionaMensagem(
      "Não encontrei essa resposta. Posso ajudar com atuação, associação, reparação, endereço, acessibilidade ou notícias. Para outros assuntos, fale com a AMPARA.",
      "bot",
      [{ texto: "Abrir contato", href: "contato.html" }]
    );
  };

  const envia = (pergunta) => {
    const limpa = pergunta.trim();
    if (!limpa) return;
    adicionaMensagem(limpa, "pessoa");
    responde(limpa);
    if (campo) campo.value = "";
  };

  sugestoes.forEach((texto) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "assistente__sugestao";
    b.textContent = texto;
    b.addEventListener("click", () => envia(texto));
    sugestoesBox.append(b);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    envia(campo.value);
  });

  const abre = (event) => {
    if (typeof dialogo.showModal !== "function") return;
    ultimoGatilho = event.currentTarget;
    dialogo.showModal();
    gatilhos.forEach((b) => b.setAttribute("aria-expanded", "true"));
    if (!log.childElementCount) {
      adicionaMensagem(
        "Olá! Sou o assistente virtual da AMPARA. Posso explicar a associação, a atuação, a reparação, a acessibilidade e como participar.",
        "bot"
      );
    }
    window.setTimeout(() => campo.focus(), 60);
  };

  const fecha = () => {
    if (dialogo.open) dialogo.close();
  };

  gatilhos.forEach((b) => b.addEventListener("click", abre));
  fechar.addEventListener("click", fecha);

  dialogo.addEventListener("close", () => {
    gatilhos.forEach((b) => b.setAttribute("aria-expanded", "false"));
    if (ultimoGatilho) ultimoGatilho.focus();
  });

  dialogo.addEventListener("click", (event) => {
    if (event.target === dialogo) fecha();
  });

  dialogo.addEventListener("cancel", (event) => {
    event.preventDefault();
    fecha();
  });

  if (typeof dialogo.showModal !== "function") {
    gatilhos.forEach((b) => {
      b.hidden = true;
    });
    dialogo.remove();
  }
})();
