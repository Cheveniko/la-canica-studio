<script lang="ts">
  import { wordmarks } from '$lib/wordmarks';

  // Cleaned-up version of the original wave: same gesture, even curves, bands taper to the right.
  const BAND_TOP = 'M-5 28C28 6 58 60 105 30L105 40C62 76 28 30 -5 50Z';
  const BAND_BOTTOM = 'M-5 50C28 30 62 76 105 40L105 44C64 100 30 56 -5 58Z';

  type Tone = { key: string; name: string; note: string; base: string; top: string; bottom: string };
  const tones: Tone[] = [
    { key: 'ecuador', name: 'Tricolor profundo', note: 'Los colores de la bandera, pero con el azul real en vez de celeste.', base: '#2440C8', top: '#FFD100', bottom: '#EF3340' },
    { key: 'marino', name: 'Tricolor marino', note: 'Azul casi negro con amarillo y rojo. Más sobrio, el color resalta solo en la ola.', base: '#14254F', top: '#FFD100', bottom: '#EF3340' },
    { key: 'cobalto', name: 'Cobalto tonal', note: 'Un solo azul eléctrico en tres tonos. Moderno, tipo app.', base: '#1F3DFF', top: '#9AA8FF', bottom: '#0A1A80' },
    { key: 'marinoTonal', name: 'Marino tonal', note: 'Azul marino en tres tonos. Serio, de medio de noticias.', base: '#14254F', top: '#5B7BD1', bottom: '#070F24' },
    { key: 'rojo', name: 'Rojo tonal', note: 'Rojo de última hora en tres tonos. Mucha energía.', base: '#FF4A2E', top: '#FFB4A6', bottom: '#A3200E' },
    { key: 'naranja', name: 'Naranja tonal', note: 'Cálido y llamativo, poco común en medios.', base: '#FF7A1A', top: '#FFCB99', bottom: '#A84600' },
    { key: 'verde', name: 'Verde tonal', note: 'Fresco y distinto. Se aleja totalmente de la bandera.', base: '#0E9F6E', top: '#86E5BF', bottom: '#055239' },
    { key: 'violeta', name: 'Violeta tonal', note: 'Lo más "tech". Sin relación con Ecuador, pura marca.', base: '#6B3CFF', top: '#BFAAFF', bottom: '#32168A' },
  ];

  const backgrounds = [
    { name: 'Amarillo', hex: '#FFD60A' },
    { name: 'Rojo', hex: '#FF4A2E' },
    { name: 'Cobalto', hex: '#1F3DFF' },
    { name: 'Verde ácido', hex: '#B6F24A' },
    { name: 'Rosa', hex: '#FF8FB1' },
    { name: 'Naranja', hex: '#FF7A1A' },
    { name: 'Papel', hex: '#F3EEE3' },
    { name: 'Blanco', hex: '#FFFFFF' },
    { name: 'Negro', hex: '#0A0A0A' },
  ];

  const headlines = [
    'Asamblea aprueba ley que prohíbe los lunes',
    'Quito declara el frío como patrimonio cultural',
    'Guayaquil y Quito firman tratado de paz por el encebollado',
    'Bus de la ecovía llega a tiempo; expertos piden calma',
    'Ministerio confirma que el bache de tu cuadra ya tiene cédula',
    'Ecuatoriano dice "ya mismo" y lo cumple: científicos investigan',
    'Encuesta: 9 de cada 10 ecuatorianos llegan "ya mismito"',
    'Tren de la Sierra anuncia nueva ruta: de tu casa a tu casa',
    'Hallan a quiteño que no tiene un pana en Guayaquil',
  ];

  // Ink or white text depending on background luminance
  const inkOn = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.4 ? '#0A0A0A' : '#FFFFFF';
  };

  let selected = $state(tones[0]);
  const wm = wordmarks.franklin;
  const gap = 22;
</script>

<svelte:head><title>Color del logo · La Canica</title></svelte:head>

{#snippet marble(t: Tone, id: string)}
  <clipPath id="c-{id}"><circle cx="50" cy="50" r="50" /></clipPath>
  <circle cx="50" cy="50" r="50" fill={t.base} />
  <g clip-path="url(#c-{id})">
    <path d={BAND_TOP} fill={t.top} />
    <path d={BAND_BOTTOM} fill={t.bottom} />
  </g>
{/snippet}

{#snippet lockup(t: Tone, ink: string, id: string)}
  <svg viewBox="0 0 {wm.base + gap + wm.w} {wm.h}" fill="none">
    <svg width={wm.base} height={wm.base} viewBox="0 0 100 100">{@render marble(t, id)}</svg>
    <path d={wm.d} fill={ink} transform="translate({wm.base + gap} 0)" />
  </svg>
{/snippet}

<main>
  <header>
    <a class="back" href="/logos">← Logos</a>
    <h1>Color del logo</h1>
    <p>La ola original, limpia. El logo usa un solo tono principal y el color fuerte va en los fondos de los posts. Toca un tono para verlo sobre los posts.</p>
  </header>

  <section class="tones">
    {#each tones as t}
      <button class:on={selected.key === t.key} onclick={() => (selected = t)}>
        <svg viewBox="0 0 100 100">{@render marble(t, `pick-${t.key}`)}</svg>
        <strong>{t.name}</strong>
        <span>{t.note}</span>
      </button>
    {/each}
  </section>

  <h2>{selected.name} en posts</h2>
  <section class="posts">
    {#each backgrounds as bg, i}
      {@const ink = inkOn(bg.hex)}
      <figure>
        <div class="post" style:background={bg.hex} style:color={ink}>
          <p>{headlines[i]}</p>
          <div class="mark">{@render lockup(selected, ink, `post-${i}`)}</div>
        </div>
        <figcaption>{bg.name}</figcaption>
      </figure>
    {/each}
  </section>

  <h2>Todos los tonos × todos los fondos</h2>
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
                <svg viewBox="0 0 100 100">{@render marble(t, `m-${t.key}-${j}`)}</svg>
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
    margin-top: 44px;
    font-size: 16px;
    font-weight: 650;
    letter-spacing: -0.01em;
  }
  .tones {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 10px;
    margin-top: 24px;
  }
  .tones button {
    display: grid;
    gap: 6px;
    align-content: start;
    padding: 14px;
    border-radius: 14px;
    text-align: left;
    background: #fff;
    box-shadow: inset 0 0 0 1px #e5e5e5;
  }
  .tones button.on {
    box-shadow: inset 0 0 0 2px #0a0a0a;
  }
  .tones svg {
    width: 56px;
    margin-bottom: 6px;
  }
  .tones strong {
    font-size: 14px;
    font-weight: 650;
  }
  .tones span {
    font-size: 12px;
    line-height: 1.4;
    color: #6b6b6b;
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
