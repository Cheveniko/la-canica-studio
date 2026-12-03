<script lang="ts">
  import { wordmarks } from '$lib/wordmarks';

  // Designs based on real marbles: colour floats inside clear glass (ring or tint),
  // cat's-eye vanes twist through the centre, air bubbles stay trapped in the glass.
  type Part = { d?: string; cx?: number; cy?: number; r?: number; rot?: number; sw?: number };
  type Design = {
    key: string;
    name: string;
    note: string;
    glass: 'ring' | 'tint' | 'solid';
    parts?: Part[];
    cuts?: Part[];
    core?: number;
  };

  const BLADE2 = 'M50 50C44 34 58 20 78 24C76 40 64 50 50 50Z';
  const BLADE = 'M50 50C48 36 58 24 74 24C70 36 62 46 50 50Z';
  const blades = (d: string, n: number): Part[] => Array.from({ length: n }, (_, i) => ({ d, rot: (360 / n) * i }));
  const BUBBLES: Part[] = [{ cx: 72, cy: 70, r: 5, sw: 2.5 }, { cx: 28, cy: 30, r: 3, sw: 2 }];
  const VANE = 'M14 58C34 18 66 82 86 42C66 72 34 28 14 58Z';

  const waves: Design[] = [
    { key: 'ojo', name: 'Ojo de gato', note: 'La aleta torcida de una canica ojo de gato, dentro de un anillo de vidrio.', glass: 'ring', parts: blades(BLADE2, 2) },
    { key: 'ojoTinte', name: 'Ojo · vidrio', note: 'La misma aleta, con el vidrio como un tinte suave.', glass: 'tint', parts: blades(BLADE2, 2) },
    { key: 'ojoBurbujas', name: 'Ojo · burbujas', note: 'Aleta, vidrio y dos burbujas de aire atrapadas.', glass: 'tint', parts: [...blades(BLADE2, 2), ...BUBBLES] },
    { key: 'polo', name: 'Polo', note: 'La canica vista desde arriba: tres aspas que giran.', glass: 'ring', parts: blades(BLADE, 3) },
    { key: 'poloTinte', name: 'Polo · vidrio', note: 'Tres aspas flotando en vidrio teñido.', glass: 'tint', parts: blades(BLADE, 3) },
    { key: 'polo4', name: 'Polo · 4 aspas', note: 'Cuatro aspas, más simétrico y estable.', glass: 'tint', parts: blades(BLADE, 4) },
    { key: 'burbujas', name: 'Burbujas', note: 'Canica sólida con la ola en lente y burbujas de aire.', glass: 'solid', cuts: [{ d: 'M-5 50C28 26 62 66 105 40C62 86 28 38 -5 50Z' }, { cx: 70, cy: 24, r: 5 }, { cx: 80, cy: 33, r: 2.8 }, { cx: 26, cy: 76, r: 3.5 }] },
    { key: 'nucleo', name: 'Núcleo', note: 'Un núcleo sólido con la aleta torcida, dentro del vidrio.', glass: 'tint', core: 30, cuts: [{ d: VANE }] },
  ];

  const tones = [
    { name: 'Azul Ecuador', hex: '#2440C8' },
    { name: 'Azul eléctrico', hex: '#1F3DFF' },
    { name: 'Marino', hex: '#14254F' },
    { name: 'Celeste original', hex: '#179AC6' },
    { name: 'Celeste cielo', hex: '#3BA8F5' },
    { name: 'Celeste profundo', hex: '#0B7FBF' },
    { name: 'Turquesa', hex: '#00A6C8' },
    { name: 'Rojo', hex: '#FF4A2E' },
    { name: 'Rojo profundo', hex: '#D7263D' },
    { name: 'Naranja', hex: '#FF6B1A' },
    { name: 'Amarillo', hex: '#FFC800' },
    { name: 'Verde', hex: '#0E9F6E' },
    { name: 'Violeta', hex: '#6B3CFF' },
    { name: 'Rosa', hex: '#FF4F8B' },
  ];

  const backgrounds = [
    { name: 'Blanco', hex: '#FFFFFF' },
    { name: 'Papel', hex: '#F3EEE3' },
    { name: 'Negro', hex: '#0A0A0A' },
    { name: 'Amarillo', hex: '#FFD60A' },
    { name: 'Rojo', hex: '#FF4A2E' },
    { name: 'Cobalto', hex: '#1F3DFF' },
    { name: 'Verde ácido', hex: '#B6F24A' },
    { name: 'Rosa', hex: '#FF8FB1' },
    { name: 'Naranja', hex: '#FF7A1A' },
  ];

  const headlines = [
    'Asamblea aprueba ley que prohíbe los lunes',
    'Quito declara el frío como patrimonio cultural',
    'Ecuatoriano dice "ya mismo" y lo cumple: científicos investigan',
    'Guayaquil y Quito firman tratado de paz por el encebollado',
    'Bus de la ecovía llega a tiempo; expertos piden calma',
    'Ministerio confirma que el bache de tu cuadra ya tiene cédula',
    'Encuesta: 9 de cada 10 ecuatorianos llegan "ya mismito"',
    'Tren de la Sierra anuncia nueva ruta: de tu casa a tu casa',
    'Hallan a quiteño que no tiene un pana en Guayaquil',
  ];

  const inkOn = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0A0A0A' : '#FFFFFF';
  };

  let tone = $state(tones[0]);
  let wave = $state(waves[0]);
  let wordColor = $state<'auto' | 'tone'>('auto');
  const wm = wordmarks.schibsted;
  const gap = 22;
</script>

<svelte:head><title>Color del logo · La Canica</title></svelte:head>

{#snippet marble(color: string, id: string, w = wave)}
  {#if w.glass === 'ring'}
    <circle cx="50" cy="50" r="46.5" stroke={color} stroke-width="7" fill="none" />
  {:else if w.glass === 'tint'}
    <circle cx="50" cy="50" r="50" fill={color} fill-opacity="0.16" />
  {/if}
  {#if w.cuts}
    <mask id="mk-{id}">
      <rect width="100" height="100" fill="white" />
      {#each w.cuts as c}
        {#if c.d}<path d={c.d} fill="black" />{:else}<circle cx={c.cx} cy={c.cy} r={c.r} fill="black" />{/if}
      {/each}
    </mask>
    <circle cx="50" cy="50" r={w.glass === 'solid' ? 50 : (w.core ?? 50)} fill={color} mask="url(#mk-{id})" />
  {/if}
  {#each w.parts ?? [] as part}
    {#if part.d}
      <path d={part.d} fill={color} transform={part.rot ? `rotate(${part.rot} 50 50)` : undefined} />
    {:else}
      <circle cx={part.cx} cy={part.cy} r={part.r} fill="none" stroke={color} stroke-width={part.sw} />
    {/if}
  {/each}
{/snippet}

{#snippet lockup(color: string, word: string, id: string)}
  <svg viewBox="0 0 {wm.base + gap + wm.w} {wm.h}" fill="none">
    <svg width={wm.base} height={wm.base} viewBox="0 0 100 100">{@render marble(color, id)}</svg>
    <path d={wm.d} fill={word} transform="translate({wm.base + gap} 0)" />
  </svg>
{/snippet}

<main>
  <header>
    <a class="back" href="/logos">← Logos</a>
    <h1>Color del logo</h1>
    <p>Diseños basados en canicas reales: el color flota dentro del vidrio, las aletas se tuercen y hay burbujas de aire. Todo en un solo color; los fondos de los posts llevan el color fuerte.</p>
  </header>

  <section class="controls">
    <fieldset>
      <legend>Texto</legend>
      <button class:on={wordColor === 'auto'} onclick={() => (wordColor = 'auto')}>Negro / blanco</button>
      <button class:on={wordColor === 'tone'} onclick={() => (wordColor = 'tone')}>Mismo color</button>
    </fieldset>
  </section>

  <h2>Canica</h2>
  <section class="waves">
    {#each waves as w}
      <button class:on={wave.key === w.key} onclick={() => (wave = w)}>
        <svg viewBox="0 0 100 100">{@render marble(tone.hex, `wave-${w.key}`, w)}</svg>
        <strong>{w.name}</strong>
        <span>{w.note}</span>
      </button>
    {/each}
  </section>

  <h2>Color</h2>
  <section class="tones">
    {#each tones as t}
      <button class:on={tone.hex === t.hex} onclick={() => (tone = t)}>
        <svg viewBox="0 0 100 100">{@render marble(t.hex, `pick-${t.hex.slice(1)}`)}</svg>
        <span>{t.name}</span>
      </button>
    {/each}
  </section>

  <h2>{wave.name} · {tone.name} en posts</h2>
  <section class="posts">
    {#each backgrounds as bg, i}
      {@const ink = inkOn(bg.hex)}
      <figure>
        <div class="post" style:background={bg.hex} style:color={ink}>
          <p>{headlines[i]}</p>
          <div class="mark">{@render lockup(tone.hex, wordColor === 'tone' ? tone.hex : ink, `post-${i}`)}</div>
        </div>
        <figcaption>{bg.name}</figcaption>
      </figure>
    {/each}
  </section>

  <h2>Todos los colores × todos los fondos</h2>
  <div class="matrix-wrap">
    <table class="matrix">
      <thead>
        <tr>
          <th></th>
          {#each backgrounds as bg}<th>{bg.name}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each tones as t}
          <tr>
            <th>{t.name}</th>
            {#each backgrounds as bg, j}
              <td style:background={bg.hex}>
                <svg viewBox="0 0 100 100">{@render marble(t.hex, `m-${t.hex.slice(1)}-${j}`)}</svg>
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 32px 20px 80px;
    color: #0a0a0a;
  }
  .back {
    font-size: 13px;
    color: #6b6b6b;
  }
  h1 {
    margin-top: 12px;
    font-size: 30px;
    font-weight: 650;
    letter-spacing: -0.03em;
  }
  header p {
    max-width: 62ch;
    margin-top: 6px;
    color: #555;
  }
  h2 {
    margin-top: 40px;
    font-size: 16px;
    font-weight: 650;
    letter-spacing: -0.01em;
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
    color: #6b6b6b;
  }
  fieldset button {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 13px;
    box-shadow: inset 0 0 0 1px #e5e5e5;
  }
  fieldset button.on {
    box-shadow: inset 0 0 0 1.5px #0a0a0a;
  }
  .waves {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
    gap: 8px;
    margin-top: 12px;
  }
  .waves button {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 4px;
    padding: 14px 10px 12px;
    border-radius: 14px;
    text-align: center;
    background: #fff;
    box-shadow: inset 0 0 0 1px #e5e5e5;
  }
  .waves button.on {
    box-shadow: inset 0 0 0 2px #0a0a0a;
  }
  .waves svg {
    width: 64px;
    margin-bottom: 6px;
  }
  .waves strong {
    font-size: 13px;
    font-weight: 650;
  }
  .waves span {
    font-size: 11px;
    line-height: 1.35;
    color: #6b6b6b;
  }
  .tones {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
    gap: 8px;
    margin-top: 12px;
  }
  .tones button {
    display: grid;
    justify-items: center;
    gap: 8px;
    padding: 14px 8px 10px;
    border-radius: 14px;
    background: #fff;
    box-shadow: inset 0 0 0 1px #e5e5e5;
  }
  .tones button.on {
    box-shadow: inset 0 0 0 2px #0a0a0a;
  }
  .tones svg {
    width: 44px;
  }
  .tones span {
    font-size: 12px;
    font-weight: 550;
  }
  .posts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 12px;
    margin-top: 14px;
  }
  figure {
    display: grid;
    gap: 6px;
  }
  figcaption {
    font-size: 12px;
    color: #6b6b6b;
  }
  .post {
    position: relative;
    aspect-ratio: 4 / 5;
    padding: 20px;
    border-radius: 12px;
    box-shadow: inset 0 0 0 1px #0000000f;
  }
  .post p {
    font-size: 23px;
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.02em;
  }
  .mark {
    position: absolute;
    left: 20px;
    bottom: 18px;
    width: 48%;
  }
  .mark :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .matrix-wrap {
    margin-top: 14px;
    overflow-x: auto;
  }
  .matrix {
    border-collapse: separate;
    border-spacing: 4px;
  }
  .matrix th {
    padding: 4px 8px;
    font-size: 11px;
    font-weight: 600;
    color: #6b6b6b;
    white-space: nowrap;
    text-align: left;
  }
  .matrix td {
    width: 64px;
    height: 64px;
    padding: 14px;
    border-radius: 10px;
    box-shadow: inset 0 0 0 1px #0000000f;
  }
  .matrix td svg {
    display: block;
    width: 100%;
  }
</style>
