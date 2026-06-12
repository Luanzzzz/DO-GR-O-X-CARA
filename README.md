# Do Grão à Xícara ☕

Uma experiência editorial **scrollytelling** sobre café, em seis capítulos.
Não há nada à venda aqui: esta página é uma **demo** das capacidades de design
e código de Luan para landing pages imersivas.

**Stack:** Vite + HTML + CSS + JS puro. Zero frameworks de UI, zero imagens —
todos os elementos visuais (grão, mapa, métodos, xícara, vapor) são SVG inline
desenhados à mão.

---

## Decisões de design

### Paleta — café sem clichê

| Token | Cor | Papel |
| --- | --- | --- |
| `--cafe-900` | `#14100D` | base escura, fundo dominante |
| `--pergaminho` | `#E8DCC8` | texto e traços sobre o escuro |
| `--torra` | `#D4742C` | acento de ação: CTA, progresso, destaques |
| `--verde-cru` | `#8A9A5B` | **cor-assinatura inesperada** — grão verde |

O `--verde-cru` aparece onde menos se espera (seleção de texto, eyebrows,
interior do grão partido no hero, início da barra de progresso) e é o que tira
a paleta do lugar-comum creme + terracota.

### Tipografia

- **Fraunces** (variável: `opsz`, `wght`, `WONK`) no display — o eixo WONK
  entra na palavra *história* do hero e na assinatura *Luan*.
- **Hanken Grotesk** no corpo.
- Hero oversized com `clamp()` até 10rem; muito espaço negativo nos capítulos.

### Arquitetura de animação — uma variável para governar tudo

Cada cena deriva **todo o seu visual de uma única custom property `--p`**
(progresso 0 → 1, registrada via `@property`):

- **Browsers com CSS scroll-driven animations** (caminho principal): uma
  keyframe `drive-p` interpola `--p` com `animation-timeline: view()` e
  `animation-range: contain` — exatamente o trecho em que a seção sticky está
  "pinada". **Zero JS no caminho da animação**, main thread livre.
- **Browsers sem suporte** (Firefox estável, Safari antigo): `main.js` detecta
  via `CSS.supports()` e um único listener de scroll + `requestAnimationFrame`
  escreve `--p` apenas nas cenas próximas da viewport (controladas por
  IntersectionObserver). O CSS visual é o mesmo — só muda o driver.
- **Sem JS e sem suporte:** um `<noscript>` força `--p: 1` e a página vira a
  versão estática final, completa e legível.

### Momento assinatura — A Torra

Um único grão muda de cor (verde-cru → canela → média → escura) por
interpolação encadeada de `color-mix()` em OKLab, enquanto **o fundo do
`<body>` inteiro escurece em sincronia** — a página é torrada junto com o
grão, e permanece torrada até o fim. Isso é feito sem nenhum JS:
`timeline-scope` no `<html>` publica a `view-timeline` do capítulo 3 para o
`<body>`.

### Outros detalhes

- **Barra de progresso** no topo: a "linha de café" enche e muda de
  verde-cru para torra conforme a leitura avança.
- **Capítulo 4 (Os Métodos):** scroll vertical vira deslocamento horizontal
  via `translateX(calc(var(--p) * min(0px, 100vw - 100%)))` — sem medir nada
  em JS. No mobile vira stack vertical com `scroll-snap`.
- **`prefers-reduced-motion`:** versão estática completa — todas as cenas no
  estado final, os quatro estágios de torra visíveis lado a lado, métodos
  empilhados, sem pin de scroll.
- **Performance:** `content-visibility: auto` nas seções abaixo da dobra
  (alturas explícitas ⇒ zero layout shift), loops decorativos pausados fora
  da viewport, fontes com `display=swap`, nenhuma imagem raster.
- **Semântica/A11y:** um `<h1>`, `<section>` + `<h2>` por capítulo,
  `<article>` nos cards, SVGs decorativos com `aria-hidden`, mapa com
  `role="img"` + `aria-label`, contraste pergaminho/café ≈ 12:1.

---

## Rodando localmente

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera dist/
npm run preview  # serve o build
```

## Deploy na Vercel

O projeto é zero-config para a Vercel:

1. Importe o repositório em [vercel.com/new](https://vercel.com/new).
2. Framework preset: **Vite** (detectado automaticamente).
   Build command `vite build`, output `dist/`.
3. Deploy. Pronto.

Ou via CLI:

```bash
npm i -g vercel
vercel
```

## Personalizando o CTA

O botão final abre o WhatsApp com mensagem pré-preenchida. Troque o número no
`href` do `.cta__btn` em `index.html` (formato `wa.me/55DDDNUMERO`).

---

✦ *Página demonstrativa — feita à mão com HTML, CSS scroll-driven e SVG.*
