/* ==========================================================================
   AMPARA — busca interna
   Índice pequeno, busca no navegador, sem servidor e sem coleta.
   ========================================================================== */
(() => {
  "use strict";

  const indice = [
    {
      titulo: "Página inicial",
      descricao: "A reparação construída com as nossas próprias mãos. Missão, atuação e caminhos para participar.",
      url: "index.html",
      chaves: "ampara inicio home missao bacia paraopeba atingidas",
    },
    {
      titulo: "Quem somos",
      descricao: "A AMPARA é uma associação sem fins lucrativos das pessoas atingidas pelo rompimento da Barragem da Mina Córrego do Feijão.",
      url: "index.html",
      chaves: "associacao missao quem somos atingidas rompimento vale",
    },
    {
      titulo: "Atuação",
      descricao: "Os nove compromissos que orientam a AMPARA: reparação integral, justiça socioambiental, participação social e mais.",
      url: "atuacao.html",
      chaves: "atuacao frentes principios reparacao justica participacao",
    },
    {
      titulo: "Reparação integral",
      descricao: "Uma reparação que alcance todos os danos, com a participação de quem foi atingido.",
      url: "atuacao.html",
      chaves: "reparacao integral danos vale crime rompimento",
    },
    {
      titulo: "Territórios e áreas prioritárias",
      descricao: "Betim, Juatuba, Igarapé, Mário Campos, Mateus Leme e São Joaquim de Bicas: áreas prioritárias, não um limite.",
      url: "atuacao.html#territorios",
      chaves: "territorios municipios betim juatuba igarape mario campos mateus leme sao joaquim bicas bacia",
    },
    {
      titulo: "Gente da bacia",
      descricao: "Mulheres, trabalhadores, comunidades negras, povos indígenas e tradicionais na construção da reparação.",
      url: "atuacao.html",
      chaves: "mulheres indigenas comunidades negras quilombolas diversidade",
    },
    {
      titulo: "Notícias e Notas",
      descricao: "Notas institucionais e a palavra da AMPARA sobre a reparação na Bacia do Paraopeba.",
      url: "noticias.html",
      chaves: "noticias notas publicacoes imprensa pauta",
    },
    {
      titulo: "A AMPARA foi criada em 2026",
      descricao: "CNPJ 70.521.865/0001-89, criada em 2026, com sede em São Joaquim de Bicas/MG.",
      url: "noticias.html#criacao",
      chaves: "cnpj criacao 2026 sede documento",
    },
    {
      titulo: "De onde vem o nome Ampara e Mutirão",
      descricao: "Amparar é dar apoio e proteção. Mutirão é auto organização, resistência e esperança.",
      url: "sobre.html#nome",
      chaves: "nome amparar mutirao paulo freire esperancar significado",
    },
    {
      titulo: "Nossa história",
      descricao: "A AMPARA foi criada como uma necessidade histórica de gerir a reparação através das nossas próprias mãos.",
      url: "sobre.html#historia",
      chaves: "historia origem criacao reparacao maos autonomia",
    },
    {
      titulo: "Dados institucionais",
      descricao: "Razão social, CNPJ, criação, sede e áreas prioritárias.",
      url: "sobre.html#dados",
      chaves: "dados cnpj criacao sede razao social documento",
    },
    {
      titulo: "Entre em contato",
      descricao: "Dúvidas, pedidos de imprensa, pautas ou vontade de fazer parte da mobilização.",
      url: "contato.html",
      chaves: "contato falar mensagem email formulario imprensa pauta associar",
    },
    {
      titulo: "Sede da AMPARA",
      descricao: "Rua Adail dos Santos Junior, nº 32, Bairro Vale do Sol II, São Joaquim de Bicas/MG.",
      url: "contato.html",
      chaves: "endereco sede rua adail santos junior vale do sol sao joaquim bicas",
    },
    {
      titulo: "Acessibilidade",
      descricao: "Declaração de acessibilidade, recursos do site, limitações e como reportar uma barreira.",
      url: "acessibilidade.html",
      chaves: "acessibilidade wcag nbr 17225 emag barreira deficiencia pcd",
    },
    {
      titulo: "Leitura fácil",
      descricao: "Preferência de leitura com fonte legível, mais espaçamento e linhas curtas.",
      url: "acessibilidade.html#leitura",
      chaves: "leitura facil dislexia fonte espacamento",
    },
    {
      titulo: "VLibras",
      descricao: "Tradução automática para Libras do gov.br. Não substitui intérprete humano em eventos ao vivo.",
      url: "acessibilidade.html#vlibras",
      chaves: "libras vlibras surdo acessibilidade gov br interprete",
    },
    {
      titulo: "Ouvir página",
      descricao: "Leitura em voz alta do conteúdo principal, com pausar, retomar e parar.",
      url: "acessibilidade.html#ouvir",
      chaves: "ouvir audio voz leitura tela",
    },
    {
      titulo: "Buscar no site",
      descricao: "Pesquise páginas, notas e assuntos da AMPARA.",
      url: "busca.html",
      chaves: "busca buscar pesquisa procurar encontrar",
    },
  ];

  const form = document.querySelector("[data-busca-form]");
  if (!form) return;

  const campo = form.querySelector("#busca-campo");
  const status = document.querySelector("[data-busca-status]");
  const lista = document.querySelector("[data-busca-resultados]");

  const normaliza = (texto) =>
    texto
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();

  const termos = (busca) =>
    normaliza(busca)
      .split(/\s+/)
      .map((t) => t.trim())
      .filter((t) => t.length >= 2);

  const pontua = (item, palavras) => {
    const titulo = normaliza(item.titulo);
    const descricao = normaliza(item.descricao);
    const chaves = normaliza(item.chaves);
    let pontos = 0;

    palavras.forEach((palavra) => {
      if (titulo.includes(palavra)) pontos += 6;
      if (descricao.includes(palavra)) pontos += 3;
      if (chaves.includes(palavra)) pontos += 2;
    });

    return pontos;
  };

  const fragmentoRealcado = (texto, palavras) => {
    const frag = document.createDocumentFragment();
    if (!palavras.length) {
      frag.append(document.createTextNode(texto));
      return frag;
    }

    const base = normaliza(texto);
    const achados = [];
    palavras.forEach((palavra) => {
      const pos = base.indexOf(palavra);
      if (pos >= 0) achados.push([pos, pos + palavra.length]);
    });

    achados.sort((a, b) => a[0] - b[0]);
    const faixas = [];
    achados.forEach(([ini, fim]) => {
      const ultimo = faixas[faixas.length - 1];
      if (ultimo && ini <= ultimo[1]) ultimo[1] = Math.max(ultimo[1], fim);
      else faixas.push([ini, fim]);
    });

    if (!faixas.length) {
      frag.append(document.createTextNode(texto));
      return frag;
    }

    let cursor = 0;
    faixas.forEach(([ini, fim]) => {
      if (ini > cursor) frag.append(document.createTextNode(texto.slice(cursor, ini)));
      const mark = document.createElement("mark");
      mark.textContent = texto.slice(ini, fim);
      frag.append(mark);
      cursor = fim;
    });
    if (cursor < texto.length) frag.append(document.createTextNode(texto.slice(cursor)));
    return frag;
  };

  const renderiza = (resultados, palavras, busca) => {
    lista.replaceChildren();

    if (!busca.trim()) {
      status.textContent = "Digite uma palavra para buscar no site.";
      return;
    }

    if (!resultados.length) {
      status.textContent = `Nenhum resultado para “${busca}”. Tente outra palavra.`;
      const vazio = document.createElement("li");
      vazio.className = "busca__vazio";
      vazio.textContent = "Nenhuma página encontrada. Você também pode falar com a AMPARA.";
      lista.append(vazio);
      return;
    }

    status.textContent = `${resultados.length} ${
      resultados.length === 1 ? "resultado" : "resultados"
    } para “${busca}”.`;

    resultados.forEach((item) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.className = "busca__resultado";
      a.href = item.url;

      const forte = document.createElement("strong");
      forte.append(fragmentoRealcado(item.titulo, palavras));

      const span = document.createElement("span");
      span.append(fragmentoRealcado(item.descricao, palavras));

      a.append(forte, span);
      li.append(a);
      lista.append(li);
    });
  };

  const buscaAgora = () => {
    const busca = campo.value.trim();
    const palavras = termos(busca);

    if (!busca) {
      renderiza([], [], "");
      return;
    }

    const resultados = indice
      .map((item) => ({ item, pontos: pontua(item, palavras) }))
      .filter(({ pontos }) => pontos > 0)
      .sort((a, b) => b.pontos - a.pontos)
      .slice(0, 12)
      .map(({ item }) => item);

    renderiza(resultados, palavras, busca);
  };

  let espera = null;
  campo.addEventListener("input", () => {
    window.clearTimeout(espera);
    espera = window.setTimeout(buscaAgora, 140);
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    window.clearTimeout(espera);
    buscaAgora();
  });

  const parametro = new URLSearchParams(window.location.search).get("q");
  if (parametro) {
    campo.value = parametro;
    buscaAgora();
  }
})();
