# Site da AMPARA

Site institucional da **Associação Mutirão da Bacia do Paraopeba (AMPARA)**.
Cinco páginas estáticas, sem build: HTML, CSS e JavaScript puro.

## No ar

- Site: <https://finweejur.github.io/ampara-site/>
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
| `404.html` | Página de erro |

## Estrutura

```
ampara/
├── assets/
│   ├── css/site.css      sistema visual, efeitos e responsivo
│   ├── js/site.js        menu, reveal, magnet, filtro, formulário
│   ├── fonts/            Zodiak + Satoshi (Fontshare, self-hosted)
│   └── img/              fotos tratadas de Nívea Magno
├── favicon.svg
├── robots.txt
└── .nojekyll             publicado no GitHub Pages
```

## Efeitos

Todos leves e com respeito a `prefers-reduced-motion`:

- **pulse**: ponto de "registro" e anel do logo;
- **hover**: cartões sobem, fotos aproximam, links deslizam;
- **glow**: brilho nos botões primários e no foco do teclado;
- **magnet**: botões seguem o cursor por até 9 px;
- **spotlight**: luz suave acompanha o cursor nas faixas escuras.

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
4. **Créditos das fotos.** As imagens são do ato de **6 anos do crime, em
   2025**, e o site credita **Nívea Magno** em todas as páginas.
5. **Domínio.** O site usa caminhos relativos, então funciona em qualquer
   host (GitHub Pages, Cloudflare Pages, hospedagem própria).

## Textos

Os textos institucionais vieram do material enviado pela AMPARA e estão
reproduzidos na íntegra, com ajustes apenas de pontuação e concordância
("populações atingidas", "acesso a direitos").

Os seis municípios citados (Betim, Juatuba, Igarapé, Mário Campos, Mateus
Leme e São Joaquim de Bicas) são **áreas prioritárias, não um limite** de
atuação. O site reforça isso no hero, na missão, na página de Atuação, nos
dados institucionais e no card de notícias.

## Acessibilidade

- HTML semântico, um `<h1>` por página e hierarquia de títulos;
- link "Pular para o conteúdo", foco visível e navegação por teclado;
- formulário com rótulos, erros ligados por `aria-describedby` e status
  `role="status"`;
- contraste mínimo AA, textos de interface a partir de 12 px;
- movimento reduzido desliga animações, magnet e spotlight.
