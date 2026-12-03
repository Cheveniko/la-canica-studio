<script lang="ts">
  import { wordmarks } from '$lib/wordmarks';

  type MarkKey = (typeof marks)[number]['key'];

  const marks = [
    { key: 'corte', name: 'Corte', note: 'Canica sólida partida por una sola curva. Monocromo puro.' },
    { key: 'dosTonos', name: 'Dos tonos', note: 'La ola original reducida a una sola curva y dos colores.' },
    { key: 'nucleo', name: 'Núcleo', note: 'El centro de color de la canica, fuera del centro.' },
    { key: 'aleta', name: 'Aleta', note: 'La cinta interna de la canica, en un solo color de acento.' },
    { key: 'tricolor', name: 'Tricolor fino', note: 'Ecuador como detalle: tres líneas finas, no tres bloques.' },
    { key: 'c', name: 'C + canica', note: 'La C de canica, con la canica rodando hacia afuera.' },
    { key: 'rodando', name: 'Rodando', note: 'La canica con líneas de velocidad, como una noticia de última hora.' },
    { key: 'punto', name: 'Punto', note: 'Solo un punto de color. Lo más mínimo posible; funciona como punto final del wordmark.' },
  ] as const;

  const accents = [
    { name: 'Amarillo', hex: '#FFD60A' },
    { name: 'Rojo', hex: '#FF3B30' },
    { name: 'Azul eléctrico', hex: '#2F54EB' },
    { name: 'Verde ácido', hex: '#B6F24A' },
    { name: 'Sin acento', hex: 'mono' },
  ];
  const themes = [
    { name: 'Negro', bg: '#0A0A0A', fg: '#FAFAFA', muted: '#8A8A8A', line: '#222' },
    { name: 'Blanco', bg: '#FAFAFA', fg: '#0A0A0A', muted: '#6B6B6B', line: '#E5E5E5' },
  ];

  let accent = $state(accents[0].hex);
  let theme = $state(themes[0]);
  let fontKey = $state<keyof typeof wordmarks>('schibsted');

  const accentColor = $derived(accent === 'mono' ? theme.fg : accent);
  const wm = $derived(wordmarks[fontKey]);
  const markSize = $derived(wm.base);
  const gap = 22;
  const dot = $derived(wm.xh * 0.3);
</script>

<svelte:head><title>Explorar logo · La Canica</title></svelte:head>

{#snippet mark(key: MarkKey)}
  {#if key === 'corte'}
    <mask id="cut"><rect width="100" height="100" fill="white" /><path d="M-2 60C28 30 70 82 102 40" stroke="black" stroke-width="8" /></mask>
    <circle cx="50" cy="50" r="50" fill="var(--fg)" mask="url(#cut)" />
  {:else if key === 'dosTonos'}
    <clipPath id="clip-dos"><circle cx="50" cy="50" r="50" /></clipPath>
    <g clip-path="url(#clip-dos)">
      <rect width="100" height="100" fill="var(--fg)" />
      <path d="M0 58C30 32 70 84 100 46L100 100L0 100Z" fill="var(--accent)" />
    </g>
  {:else if key === 'nucleo'}
    <circle cx="50" cy="50" r="50" fill="var(--fg)" />
    <circle cx="36" cy="64" r="20" fill="var(--accent)" />
  {:else if key === 'aleta'}
    <circle cx="50" cy="50" r="50" fill="var(--fg)" />
    <path d="M6 52C30 18 66 60 94 46C70 82 34 40 6 52Z" fill="var(--accent)" />
  {:else if key === 'tricolor'}
    <clipPath id="clip-tri"><circle cx="50" cy="50" r="50" /></clipPath>
    <circle cx="50" cy="50" r="50" fill="var(--fg)" />
    <g clip-path="url(#clip-tri)">
      <path d="M0 50C30 30 70 72 100 44L100 52C70 80 30 38 0 58Z" fill="#FFD100" />
      <path d="M0 58C30 38 70 80 100 52L100 56C70 84 30 42 0 62Z" fill="#0033A0" />
      <path d="M0 62C30 42 70 84 100 56L100 60C70 88 30 46 0 66Z" fill="#EF3340" />
    </g>
  {:else if key === 'c'}
    <path d="M78.3 21.7A40 40 0 1 0 78.3 78.3" stroke="var(--fg)" stroke-width="18" stroke-linecap="round" />
    <circle cx="84" cy="50" r="13" fill="var(--accent)" />
  {:else if key === 'rodando'}
    <circle cx="66" cy="50" r="32" fill="var(--accent)" />
    <path d="M10 36H24M2 50H24M12 64H24" stroke="var(--fg)" stroke-width="7" stroke-linecap="round" />
  {:else}
    <circle cx="50" cy="50" r="30" fill="var(--accent)" />
  {/if}
{/snippet}

<main style:--bg={theme.bg} style:--fg={theme.fg} style:--muted={theme.muted} style:--line={theme.line} style:--accent={accentColor}>
  <header>
    <a class="back" href="/logos">← Logos</a>
    <h1>Explorar: más minimal</h1>
    <p>Pocos colores, formas exactas y un wordmark más liviano. Cambia los controles y anota cuáles te provocan algo, aunque sea a medias.</p>

    <div class="controls">
      <fieldset>
        <legend>Acento</legend>
        {#each accents as a}
          <button class:on={accent === a.hex} onclick={() => (accent = a.hex)}>
            <span class="sw" style:background={a.hex === 'mono' ? theme.fg : a.hex}></span>{a.name}
          </button>
        {/each}
      </fieldset>
      <fieldset>
        <legend>Fondo</legend>
        {#each themes as t}
          <button class:on={theme === t} onclick={() => (theme = t)}>{t.name}</button>
        {/each}
      </fieldset>
      <fieldset>
        <legend>Wordmark</legend>
        {#each Object.entries(wordmarks) as [k, w]}
          <button class:on={fontKey === k} onclick={() => (fontKey = k as keyof typeof wordmarks)}>{w.name}</button>
        {/each}
      </fieldset>
    </div>
  </header>

  <section class="grid">
    {#each marks as m, i}
      <article>
        <span class="num">{String(i + 1).padStart(2, '0')}</span>
        <svg class="big" viewBox="0 0 100 100" fill="none">{@render mark(m.key)}</svg>
        <div class="small">
          <svg viewBox="0 0 100 100" width="32" fill="none">{@render mark(m.key)}</svg>
          <svg viewBox="0 0 100 100" width="16" fill="none">{@render mark(m.key)}</svg>
        </div>
        <h2>{m.name}</h2>
        <p>{m.note}</p>
      </article>
    {/each}
  </section>

  <h2 class="section-title">Con wordmark</h2>
  <section class="lockups">
    {#each marks as m, i}
      <article>
        <span class="num">{String(i + 1).padStart(2, '0')}</span>
        {#if m.key === 'punto'}
          <svg viewBox="0 0 {wm.w + dot * 1.4} {wm.h}" fill="none">
            <path d={wm.d} fill="var(--fg)" />
            <circle cx={wm.w + dot * 0.75} cy={wm.base - dot / 2} r={dot / 2} fill="var(--accent)" />
          </svg>
        {:else}
          <svg viewBox="0 0 {markSize + gap + wm.w} {wm.h}" fill="none">
            <svg x="0" y="0" width={markSize} height={markSize} viewBox="0 0 100 100" overflow="visible">{@render mark(m.key)}</svg>
            <path d={wm.d} fill="var(--fg)" transform="translate({markSize + gap} 0)" />
          </svg>
        {/if}
      </article>
    {/each}
  </section>
</main>

<style>
  main {
    min-height: 100dvh;
    padding: 32px 20px 80px;
    background: var(--bg);
    color: var(--fg);
    transition: background 0.2s, color 0.2s;
  }
  header,
  .grid,
  .lockups,
  .section-title {
    max-width: 1100px;
    margin-inline: auto;
  }
  .back {
    font-size: 13px;
    color: var(--muted);
  }
  h1 {
    margin-top: 12px;
    font-size: 30px;
    font-weight: 650;
    letter-spacing: -0.03em;
  }
  header > p {
    max-width: 60ch;
    margin-top: 6px;
    color: var(--muted);
  }
  .controls {
    display: flex;
    flex-wrap: wrap;
    gap: 12px 28px;
    margin-top: 20px;
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  legend {
    float: left;
    margin-right: 6px;
    font-size: 12px;
    color: var(--muted);
  }
  fieldset button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 13px;
    color: var(--fg);
    box-shadow: inset 0 0 0 1px var(--line);
  }
  fieldset button.on {
    box-shadow: inset 0 0 0 1.5px var(--fg);
  }
  .sw {
    width: 12px;
    height: 12px;
    border-radius: 50%;
  }
  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 1px;
    margin-top: 32px;
    background: var(--line);
    border: 1px solid var(--line);
  }
  article {
    position: relative;
    display: grid;
    align-content: start;
    gap: 6px;
    padding: 20px;
    background: var(--bg);
  }
  .num {
    font-size: 11px;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
  }
  .big {
    width: 46%;
    margin: 18px auto 22px;
  }
  .small {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  article h2 {
    margin-top: 8px;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  article p {
    font-size: 13px;
    line-height: 1.45;
    color: var(--muted);
  }
  .section-title {
    margin-top: 56px;
    font-size: 15px;
    font-weight: 600;
  }
  .lockups {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 1px;
    margin-top: 16px;
    background: var(--line);
    border: 1px solid var(--line);
  }
  .lockups article {
    padding: 20px 28px 36px;
  }
  .lockups svg {
    width: 78%;
    height: auto;
    margin: 16px auto 0;
  }
</style>
