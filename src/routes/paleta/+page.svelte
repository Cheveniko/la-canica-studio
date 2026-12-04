<script lang="ts">
  import { wordmarks } from '$lib/wordmarks';

  type Swatch = { name: string; hex: string; use: string };

  const brand: Swatch[] = [
    { name: 'Celeste cielo', hex: '#3BA8F5', use: 'Logo y color de marca' },
    { name: 'Celeste hondo', hex: '#0B6FB8', use: 'Logo chico en fondos claros, enlaces, botones' },
    { name: 'Celeste vidrio', hex: '#DCEFFE', use: 'Superficies suaves, tinte de vidrio' },
  ];
  const neutrals: Swatch[] = [
    { name: 'Tinta', hex: '#0B1220', use: 'Texto y negro de marca' },
    { name: 'Grafito', hex: '#5B6472', use: 'Texto secundario' },
    { name: 'Línea', hex: '#E4E7EC', use: 'Bordes y divisores' },
    { name: 'Papel', hex: '#F6F4EF', use: 'Fondo cálido' },
    { name: 'Blanco', hex: '#FFFFFF', use: 'Superficies' },
  ];

  const INK = '#0B1220';
  const WHITE = '#FFFFFF';
  const SKY = '#3BA8F5';
  const DEEP = '#0B6FB8';

  // Post backgrounds with the logo color that goes on top and a suggested news section.
  const posts = [
    { name: 'Celeste', hex: SKY, logo: INK, text: INK, section: 'Portada', headline: 'Quito declara el frío como patrimonio cultural' },
    { name: 'Tinta', hex: INK, logo: SKY, text: WHITE, section: 'Política', headline: 'Asamblea aprueba ley que prohíbe los lunes' },
    { name: 'Amarillo', hex: '#FFD23F', logo: INK, text: INK, section: 'Exclusiva', headline: 'Bus de la ecovía llega a tiempo; expertos piden calma' },
    { name: 'Coral', hex: '#FF5A4E', logo: INK, text: INK, section: 'Última hora', headline: 'Ministerio confirma que el bache de tu cuadra ya tiene cédula' },
    { name: 'Lima', hex: '#C8F169', logo: INK, text: INK, section: 'Farándula', headline: 'Hallan a quiteño que no tiene un pana en Guayaquil' },
    { name: 'Rosa', hex: '#FFB8CB', logo: INK, text: INK, section: 'Sociedad', headline: 'Encuesta: 9 de cada 10 ecuatorianos llegan "ya mismito"' },
    { name: 'Papel', hex: '#F6F4EF', logo: DEEP, text: INK, section: 'Opinión', headline: 'Ecuatoriano dice "ya mismo" y lo cumple: científicos investigan' },
  ];

  const luminance = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
      const s = c / 255;
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a: string, b: string) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
  };
  // Logo is a graphic: 3:1 is the minimum; text needs 4.5:1.
  const grade = (ratio: number) => (ratio >= 4.5 ? 'ok' : ratio >= 3 ? 'justo' : 'no');

  const logoColors = [
    { name: 'Celeste cielo', hex: SKY },
    { name: 'Celeste hondo', hex: DEEP },
    { name: 'Tinta', hex: INK },
    { name: 'Blanco', hex: WHITE },
  ];

  const wm = wordmarks.schibsted;
  const gap = 22;
  const LENS = 'M-5 50C28 26 62 66 105 40C62 86 28 38 -5 50Z';

  type Detail = 'full' | 'simple' | 'none';
  const details: { key: Detail; name: string }[] = [
    { key: 'full', name: 'Completa' },
    { key: 'simple', name: 'Una burbuja' },
    { key: 'none', name: 'Sin burbujas' },
  ];
  const igModes = [
    { name: 'IG modo claro', bg: '#FFFFFF', fg: '#0B1220', muted: '#737373', line: '#DBDBDB' },
    { name: 'IG modo oscuro', bg: '#000000', fg: '#F5F5F5', muted: '#A8A8A8', line: '#262626' },
  ];
  const tabModes = [
    { name: 'Pestaña clara', bar: '#DEE1E6', tab: '#FFFFFF', fg: '#1F1F1F' },
    { name: 'Pestaña oscura', bar: '#202124', tab: '#35363A', fg: '#E8EAED' },
  ];
</script>

<svelte:head>
  <title>Paleta · La Canica</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@500;600;700;800&display=swap" rel="stylesheet" />
</svelte:head>

{#snippet marble(color: string, id: string, detail: Detail = 'full')}
  <mask id="b-{id}">
    <circle cx="50" cy="50" r="50" fill="white" />
    <path d={LENS} fill="black" />
    {#if detail !== 'none'}<circle cx="70" cy="24" r={detail === 'simple' ? 7 : 5} fill="black" />{/if}
    {#if detail === 'full'}
      <circle cx="80" cy="33" r="2.8" fill="black" />
      <circle cx="26" cy="76" r="3.5" fill="black" />
    {/if}
  </mask>
  <rect width="100" height="100" fill={color} mask="url(#b-{id})" />
{/snippet}

{#snippet lockup(color: string, id: string)}
  <svg viewBox="0 0 {wm.base + gap + wm.w} {wm.h}" fill="none">
    <svg width={wm.base} height={wm.base} viewBox="0 0 100 100">{@render marble(color, id)}</svg>
    <path d={wm.d} fill={color} transform="translate({wm.base + gap} 0)" />
  </svg>
{/snippet}

{#snippet swatches(list: Swatch[])}
  <div class="swatches">
    {#each list as s}
      <div class="swatch">
        <div class="chip" style:background={s.hex}></div>
        <strong>{s.name}</strong>
        <code>{s.hex}</code>
        <span>{s.use}</span>
      </div>
    {/each}
  </div>
{/snippet}

<main>
  <header>
    <div class="brand">{@render lockup(SKY, 'hero')}</div>
    <h1>Paleta</h1>
    <p>Canica "Burbujas" en celeste cielo. El logo es minimalista y el color fuerte va en los fondos de los posts.</p>
  </header>

  <h2>Marca</h2>
  {@render swatches(brand)}

  <h2>Neutros</h2>
  {@render swatches(neutrals)}

  <h2>Fondos de post</h2>
  <p class="lead">Cada fondo con el color de logo que le corresponde y una sección sugerida, para que el feed se lea por colores.</p>
  <section class="posts">
    {#each posts as p, i}
      <figure>
        <div class="post" style:background={p.hex} style:color={p.text}>
          <span class="tag" style:color={p.text} style:border-color={p.text}>{p.section}</span>
          <p>{p.headline}</p>
          <div class="mark">{@render lockup(p.logo, `post-${i}`)}</div>
        </div>
        <figcaption>
          <strong>{p.name}</strong> <code>{p.hex}</code>
          <span>Logo: {logoColors.find((l) => l.hex === p.logo)?.name}</span>
        </figcaption>
      </figure>
    {/each}
  </section>

  <h2>Avatar</h2>
  <section class="avatars">
    {#each [{ bg: SKY, fg: WHITE, n: 'Celeste / blanco' }, { bg: SKY, fg: '#F6F4EF', n: 'Celeste / papel' }, { bg: SKY, fg: '#FFF4D6', n: 'Celeste / crema' }, { bg: SKY, fg: '#DCEFFE', n: 'Celeste / hielo' }, { bg: SKY, fg: '#EDE6DA', n: 'Celeste / hueso' }, { bg: SKY, fg: INK, n: 'Celeste / tinta' }, { bg: INK, fg: SKY, n: 'Tinta / celeste' }, { bg: WHITE, fg: SKY, n: 'Blanco / celeste' }] as a, i}
      <figure>
        <div class="avatar" style:background={a.bg}>
          <svg viewBox="0 0 100 100">{@render marble(a.fg, `av-${i}`)}</svg>
        </div>
        <figcaption>{a.n}</figcaption>
      </figure>
    {/each}
  </section>

  <h2>Avatar de IG · canica a sangre</h2>
  <p class="lead">La bola llena todo el avatar; la ola y las burbujas recortadas dejan ver blanco.</p>
  <section class="ig">
    {#each igModes as m, mi}
      <div class="ig-screen" style:background={m.bg} style:color={m.fg}>
        <span class="ig-label" style:color={m.muted}>{m.name}</span>
        <div class="ig-profile">
          <div class="ig-avatar" style:width="86px">
            <svg viewBox="0 0 100 100">{@render marble(SKY, `ig-${mi}-big`)}</svg>
          </div>
          <div>
            <strong>lacanica.ec</strong>
            <span style:color={m.muted}>Noticias que no pasaron, pero podrían.</span>
          </div>
        </div>
        <div class="ig-stories" style:border-color={m.line}>
          {#each [56, 32, 24] as size}
            <div class="ig-small">
              <div class="ig-avatar" style:width="{size}px">
                <svg viewBox="0 0 100 100">{@render marble(SKY, `ig-${mi}-${size}`)}</svg>
              </div>
              <span style:color={m.muted}>{size}px</span>
            </div>
          {/each}
          <p class="ig-comment">
            <span class="ig-avatar" style:width="24px"><svg viewBox="0 0 100 100">{@render marble(SKY, `ig-${mi}-c`)}</svg></span>
            <span><strong>lacanica.ec</strong> <span style:color={m.muted}>confirmado por fuentes que no existen</span></span>
          </p>
        </div>
      </div>
    {/each}
  </section>

  <h2>Favicon</h2>
  <p class="lead">Fondo transparente, solo la bola. A 16 px las burbujas chicas se pierden, por eso hay versiones simplificadas.</p>
  <section class="favicons">
    {#each tabModes as t, ti}
      <div class="browser" style:background={t.bar}>
        <span class="tab-label" style:color={t.fg}>{t.name}</span>
        {#each details as d}
          <div class="tab" style:background={t.tab} style:color={t.fg}>
            <svg viewBox="0 0 100 100" width="16" height="16">{@render marble(SKY, `tab-${ti}-${d.key}`, d.key)}</svg>
            <span>La Canica · {d.name}</span>
          </div>
        {/each}
      </div>
    {/each}
    <div class="fav-sizes">
      {#each details as d}
        <figure>
          <div class="fav-row">
            {#each [48, 32, 16] as size}
              <svg viewBox="0 0 100 100" width={size} height={size}>{@render marble(SKY, `fs-${d.key}-${size}`, d.key)}</svg>
            {/each}
          </div>
          <figcaption>{d.name}</figcaption>
        </figure>
      {/each}
    </div>
  </section>

  <h2>Contraste del logo</h2>
  <p class="lead">
    El logo es un gráfico: necesita al menos 3:1 para leerse bien. <b>ok</b> ≥ 4.5 · <b>justo</b> ≥ 3 · <b>no</b> &lt; 3. Los marcados con ● son
    los que usa cada fondo.
  </p>
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Fondo</th>
          {#each logoColors as l}<th>{l.name}</th>{/each}
        </tr>
      </thead>
      <tbody>
        {#each posts as p}
          <tr>
            <th><span class="dot" style:background={p.hex}></span>{p.name}</th>
            {#each logoColors as l}
              {@const r = contrast(p.hex, l.hex)}
              <td class={grade(r)}>
                {p.logo === l.hex ? '● ' : ''}{r.toFixed(1)} <small>{grade(r)}</small>
              </td>
            {/each}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>

  <h2>Interfaz del estudio</h2>
  <section class="ui">
    <button class="primary">Exportar post</button>
    <button class="primary alt">Exportar post</button>
    <button class="secondary">Cambiar fondo</button>
    <span class="error">No se pudo cargar la imagen</span>
  </section>
  <p class="lead">Botón principal en celeste hondo con texto blanco, o celeste cielo con texto tinta. Celeste cielo con texto blanco no se lee.</p>
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 32px 20px 80px;
    color: #0b1220;
    font-family: 'Schibsted Grotesk', system-ui, sans-serif;
  }
  .brand {
    width: 220px;
  }
  .brand :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  h1 {
    margin-top: 28px;
    font-size: 32px;
    font-weight: 700;
    letter-spacing: -0.03em;
  }
  header p,
  .lead {
    max-width: 62ch;
    margin-top: 6px;
    color: #5b6472;
    font-size: 15px;
  }
  h2 {
    margin-top: 48px;
    font-size: 17px;
    font-weight: 700;
    letter-spacing: -0.01em;
  }
  .swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
    gap: 12px;
    margin-top: 14px;
  }
  .swatch {
    display: grid;
    gap: 2px;
  }
  .chip {
    height: 84px;
    margin-bottom: 8px;
    border-radius: 12px;
    box-shadow: inset 0 0 0 1px #0b122014;
  }
  .swatch strong {
    font-size: 14px;
    font-weight: 650;
  }
  code {
    font-size: 12px;
    color: #5b6472;
  }
  .swatch span {
    font-size: 12px;
    color: #5b6472;
  }
  .posts {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
    gap: 14px;
    margin-top: 14px;
  }
  figure {
    display: grid;
    gap: 6px;
  }
  figcaption {
    display: flex;
    flex-wrap: wrap;
    gap: 2px 8px;
    font-size: 13px;
  }
  figcaption span {
    width: 100%;
    font-size: 12px;
    color: #5b6472;
  }
  .post {
    position: relative;
    aspect-ratio: 4 / 5;
    padding: 20px;
    border-radius: 12px;
    box-shadow: inset 0 0 0 1px #0b122014;
  }
  .tag {
    display: inline-block;
    padding: 3px 9px;
    border: 1.5px solid;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .post p {
    margin-top: 12px;
    font-size: 24px;
    font-weight: 800;
    line-height: 1.05;
    letter-spacing: -0.025em;
  }
  .mark {
    position: absolute;
    left: 20px;
    bottom: 18px;
    width: 46%;
  }
  .mark :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .avatars {
    display: flex;
    flex-wrap: wrap;
    gap: 20px;
    margin-top: 14px;
  }
  .avatar {
    display: grid;
    place-items: center;
    width: 112px;
    height: 112px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #0b122014;
  }
  .avatar svg {
    width: 62%;
  }
  .avatars figcaption {
    font-size: 12px;
    color: #5b6472;
  }
  .ig {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 14px;
    margin-top: 14px;
  }
  .ig-screen {
    padding: 16px 18px 20px;
    border-radius: 16px;
    box-shadow: inset 0 0 0 1px #0b122014;
    font-family: system-ui, sans-serif;
  }
  .ig-label {
    font-size: 11px;
  }
  .ig-profile {
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 12px;
    font-size: 14px;
  }
  .ig-profile > div:last-child {
    display: grid;
    gap: 2px;
  }
  .ig-profile span {
    font-size: 13px;
  }
  .ig-avatar {
    display: inline-block;
    flex: none;
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    background: #fff;
    vertical-align: middle;
  }
  .ig-avatar svg {
    display: block;
    width: 100%;
    height: 100%;
  }
  .ig-stories {
    display: flex;
    flex-wrap: wrap;
    align-items: end;
    gap: 18px;
    margin-top: 18px;
    padding-top: 16px;
    border-top: 1px solid;
  }
  .ig-small {
    display: grid;
    justify-items: center;
    gap: 4px;
    font-size: 10px;
  }
  .ig-comment {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    font-size: 13px;
  }
  .favicons {
    display: grid;
    gap: 12px;
    margin-top: 14px;
  }
  .browser {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
    padding: 10px 10px 0;
    border-radius: 12px 12px 0 0;
    font-family: system-ui, sans-serif;
  }
  .tab-label {
    width: 100%;
    font-size: 11px;
    opacity: 0.7;
  }
  .tab {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 9px 14px;
    border-radius: 9px 9px 0 0;
    font-size: 12px;
  }
  .tab svg {
    flex: none;
  }
  .fav-sizes {
    display: flex;
    flex-wrap: wrap;
    gap: 28px;
    margin-top: 6px;
  }
  .fav-row {
    display: flex;
    align-items: end;
    gap: 12px;
  }
  .fav-sizes figcaption {
    font-size: 12px;
    color: #5b6472;
  }
  .table-wrap {
    margin-top: 14px;
    overflow-x: auto;
  }
  table {
    border-collapse: collapse;
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    padding: 8px 12px;
    border-bottom: 1px solid #e4e7ec;
    text-align: left;
    white-space: nowrap;
  }
  thead th {
    font-size: 12px;
    font-weight: 600;
    color: #5b6472;
  }
  tbody th {
    font-weight: 600;
  }
  .dot {
    display: inline-block;
    width: 12px;
    height: 12px;
    margin-right: 8px;
    border-radius: 50%;
    vertical-align: -1px;
    box-shadow: inset 0 0 0 1px #0b122026;
  }
  td small {
    color: #5b6472;
  }
  td.no {
    color: #c23a30;
  }
  td.justo {
    color: #9a6b00;
  }
  .ui {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
  }
  .ui button {
    padding: 10px 16px;
    border-radius: 10px;
    font: inherit;
    font-size: 14px;
    font-weight: 650;
  }
  .primary {
    background: #0b6fb8;
    color: #fff;
  }
  .primary.alt {
    background: #3ba8f5;
    color: #0b1220;
  }
  .secondary {
    background: #fff;
    color: #0b1220;
    box-shadow: inset 0 0 0 1px #e4e7ec;
  }
  .error {
    font-size: 13px;
    font-weight: 600;
    color: #d83a2f;
  }
</style>
