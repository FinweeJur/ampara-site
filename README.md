# Site da AMPARA

Site institucional da **Associação Mutirão da Bacia do Paraopeba (AMPARA)**.
Sete páginas estáticas (mais a 404), sem build: HTML, CSS e JavaScript puro.

## No ar

- Site: <https://amparaatingidos.org.br/>
- Repositório: <https://github.com/FinweeJur/ampara-site>

Cada push na branch `main` republica o site pelo GitHub Pages.

## Prévia local

```powershell
cd X:\DevCoder\OpenCode\ampara
python -m http.server 4321
```

Abra `http://localhost:4321`.

## Páginas

| Arquivo | Conteúdo |
|---|---|
| `index.html` | Início: hero, missão, princípios, citação, nome, notícias |
| `atuacao.html` | Nove frentes, territórios, gente da bacia |
| `noticias.html` | Notas e notícias com filtro por tipo |
| `sobre.html` | Missão, nome Ampara/Mutirão, história, dados institucionais |
| `contato.html` | Formulário, sede, dados institucionais |
| `busca.html` | Busca interna no navegador |
| `acessibilidade.html` | Declaração, recursos e como reportar barreiras |
| `404.html` | Página de erro |

## Estrutura

```
ampara/
├── assets/
│   ├── css/site.css      sistema visual, efeitos e responsivo
│   ├── css/acessibilidade.css  barra, temas, leitura, busca e chat
│   ├── css/icones.css    ícones Lucide em SVG (máscara CSS)
│   ├── js/site.js        menu, reveal, magnet, filtro, formulário
│   ├── js/acessibilidade.js    A−/A+, temas, contraste, fala e VLibras
│   ├── js/assistente.js  chatbot determinístico em diálogo nativo
│   ├── js/busca.js       índice e busca no navegador
│   ├── fonts/            Zodiak + Satoshi (Fontshare, self-hosted)
│   └── img/              fotos tratadas de Nívea Magno e Patrícia Sousa
├── favicon.svg
├── robots.txt
└── .nojekyll             publicado no GitHub Pages
```

## Efeitos

Todos leves e com respeito a `prefers-reduced-motion`:

- **pulse**: ponto de destaque e anel do logo;
- **hover**: cartões sobem, fotos aproximam, links deslizam;
- **glow**: brilho nos botões primários e no foco do teclado;
- **magnet**: botões seguem o cursor por até 9 px;
- **spotlight**: luz suave acompanha o cursor nas faixas escuras.

## Acessibilidade e ferramentas

- Barra abaixo do cabeçalho, alinhada ao logo e em uma linha no desktop, com **A−/A+**
  (90%–150%), tema claro/escuro/sistema, alto contraste, leitura fácil,
  ouvir página, **VLibras oficial sob demanda** e assistente.
- **Dicas (tooltips)** nos botões, no mouse e no foco, com `role="tooltip"` e
  `aria-describedby`; explicam o efeito de cada controle.
- **Tema claro** troca as faixas verdes por verde-claro e texto escuro; o escuro
  mantém o contraste alto.
- **Ícones Lucide** inline em máscara CSS, sem biblioteca de ícones no carregamento.
- **Assistente virtual** em diálogo nativo antes do rodapé, centralizado na tela;
  não é atendimento humano e não envia mensagens a servidor.
- Fotos com `object-position` ajustado para manter os rostos mais centrados.
- **Busca interna** em `busca.html`, com índice no navegador e status de
  resultados. Nada do que a pessoa digita é enviado a servidor.
- **Assistente virtual** com respostas prontas sobre a AMPARA. Não é
  atendimento humano, não dá orientação jurídica e não grava histórico.
- Declaração completa em `acessibilidade.html`, com canal para reportar
  barreiras.
- Testes: axe e Lighthouse 100 em acessibilidade; teclado, foco, zoom 200%,
  320–1600 px, leitura fácil, alto contraste e árvore de acessibilidade.

## Antes de publicar de verdade

1. **E-mail do formulário.** Hoje o envio abre o aplicativo de e-mail do
   visitante para `contato@amparaparaopeba.org.br`, um endereço provisório.
   Troque em `contato.html` (`data-mailbox` e `action`) quando o e-mail
   oficial existir.
2. **Redes sociais.** Nenhum perfil foi informado. Se houver Instagram,
   acrescente no rodapé e na página de contato.
3. **Notícias.** As quatro notas iniciais são institucionais. Ao publicar
   uma notícia real, copie um `.note-card` e use `data-type="noticia"`.
   Atualize também os contadores do filtro (`Todas`, `Notas`, `Notícias`).
4. **Créditos das fotos.** As imagens do ato de **6 anos do crime, em
   2025** são de **Nívea Magno**; as de 2024 (Dia da Amazônia e Encontro das
   Mulheres da Bacia do Paraopeba) são de **Patrícia Sousa**. O rodapé cita
   as duas fotógrafas.
5. **Domínio.** O site usa caminhos relativos, então funciona em qualquer
   host (GitHub Pages, Cloudflare Pages, hospedagem própria).

## Textos

Os textos institucionais vieram do material enviado pela AMPARA e estão
reproduzidos na íntegra, com ajustes apenas de pontuação e concordância
("populações atingidas", "acesso a direitos").

O site não apresenta municípios prioritários: a atuação é descrita como
toda a Bacia do Paraopeba e a Represa de Três Marias. A única cidade citada
é a da sede, São Joaquim de Bicas/MG.

## Base técnica de acessibilidade

- HTML semântico, um `<h1>` por página, landmarks e hierarquia de títulos;
- link "Pular para o conteúdo", foco visível e navegação por teclado;
- formulário com rótulos, erros ligados por `aria-describedby` e status
  `role="status"`;
- contraste mínimo AA, textos de interface a partir de 12 px;
- movimento reduzido desliga animações, magnet e spotlight;
- imagens com `width`/`height`, `srcset`/WebP na imagem principal e `alt`
  descritivo.

Última revisão: 10/12/2026.
