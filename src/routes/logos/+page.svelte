<script lang="ts">
  import { colors, logos, marbles } from '$lib/logos';

  const options = [
    {
      key: 'a1',
      name: 'A1 · Punto de la i — Libre Franklin',
      note: 'La canica reemplaza el punto de la i. Libre Franklin viene de Franklin Gothic, la fuente clásica de los titulares de periódico, así que encaja con la parodia de noticias.',
    },
    {
      key: 'a2',
      name: 'A2 · Punto de la i — Schibsted Grotesk',
      note: 'Fuente diseñada para Schibsted, un grupo de medios noruego. Tiene remates cortados que le dan un tono de prensa contemporánea, con más personalidad que A1.',
    },
    {
      key: 'a3',
      name: 'A3 · Punto de la i — Archivo',
      note: 'Grotesca de origen argentino, sobria y bien compacta. Es la más neutra de las tres.',
    },
    {
      key: 'b',
      name: 'B · Ícono geométrico',
      note: 'La canica como ícono al lado de LA CANICA en Space Grotesk. Es la versión más tipo medio o noticiero.',
    },
    {
      key: 'c',
      name: 'C · Punto final',
      note: 'Texto apilado en Unbounded. La canica funciona como punto final, como diciendo "y punto". Es la más editorial y con más actitud.',
    },
  ] as const;

  const swatches = Object.entries(colors);
  const marbleList = Object.entries(marbles);
</script>

<svelte:head><title>Logos · La Canica</title></svelte:head>

<main>
  <header>
    <p class="eyebrow">La Canica · línea gráfica</p>
    <h1>Alternativas de logo</h1>
    <p class="explore"><a href="/logos/color">Color del logo (lo más nuevo) →</a></p>
    <p class="explore"><a href="/logos/explorar">Explorar una dirección más minimal →</a></p>
    <ul class="swatches">
      {#each swatches as [name, hex]}
        <li><span style:background={hex}></span>{name} <code>{hex}</code></li>
      {/each}
    </ul>
  </header>

  <section>
    <div class="meta">
      <h2>Canicas</h2>
      <p>Todos los logos de abajo usan la canica original con la paleta nueva. Estas son las alternativas para el ícono.</p>
    </div>
    <div class="marbles">
      {#each marbleList as [key, m]}
        <article>
          <div class="marble-big">{@html m.svg}</div>
          <div class="sizes small">
            <span style:width="40px">{@html m.svg}</span>
            <span style:width="24px">{@html m.svg}</span>
            <span style:width="16px">{@html m.svg}</span>
          </div>
          <h3>{m.name}</h3>
          <p>{m.note}</p>
          <a class="dl" href="/logos/canicas/{key}.svg" download>SVG</a>
        </article>
      {/each}
    </div>
  </section>

  {#each options as opt}
    {@const logo = logos[opt.key]}
    <section>
      <div class="meta">
        <h2>{opt.name}</h2>
        <p>{opt.note}</p>
        <nav>
          <a href="/logos/opcion-{opt.key}.svg" download>SVG oscuro</a>
          <a href="/logos/opcion-{opt.key}-blanco.svg" download>SVG blanco</a>
          <a href="/logos/opcion-{opt.key}-icono.svg" download>Ícono</a>
        </nav>
      </div>

      <div class="boards">
        <div class="board dark">{@html logo.logo}</div>
        <div class="board light">{@html logo.logo}</div>
        <div class="board yellow">{@html logo.logo}</div>
      </div>

      <div class="uses">
        <figure>
          <div class="avatar">{@html logo.icon}</div>
          <figcaption>Avatar IG</figcaption>
        </figure>
        <figure>
          <div class="sizes">
            <span style:width="48px">{@html logo.icon}</span>
            <span style:width="32px">{@html logo.icon}</span>
            <span style:width="20px">{@html logo.icon}</span>
          </div>
          <figcaption>Tamaños chicos</figcaption>
        </figure>
        <figure>
          <div class="post">
            <p>Gobierno anuncia que los huecos de la vía ahora son "patrimonio cultural"</p>
            <div class="watermark">{@html logo.logo}</div>
          </div>
          <figcaption>Marca de agua en post</figcaption>
        </figure>
      </div>
    </section>
  {/each}
</main>

<style>
  main {
    max-width: 1100px;
    margin: 0 auto;
    padding: 32px 20px 80px;
    color: #0e1a2b;
  }
  .eyebrow {
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: #5b6472;
  }
  h1 {
    margin: 4px 0 16px;
    font-size: 32px;
    font-weight: 800;
    letter-spacing: -0.02em;
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 18px;
    font-size: 13px;
  }
  .swatches li {
    display: flex;
    align-items: center;
    gap: 6px;
  }
  .swatches span {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #0e1a2b26;
  }
  code {
    color: #5b6472;
  }
  section {
    margin-top: 48px;
    padding-top: 28px;
    border-top: 1px solid #0e1a2b1f;
  }
  .meta h2 {
    font-size: 20px;
    font-weight: 800;
  }
  .meta p {
    max-width: 62ch;
    margin-top: 4px;
    color: #3d4654;
    font-size: 15px;
  }
  nav {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 12px;
  }
  nav a {
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 13px;
    font-weight: 600;
    color: #0e1a2b;
    background: #0e1a2b0d;
    box-shadow: inset 0 0 0 1px #0e1a2b1f;
  }
  nav a:hover {
    background: #0e1a2b17;
  }
  .boards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 12px;
    margin-top: 20px;
  }
  .board {
    display: grid;
    place-items: center;
    aspect-ratio: 4 / 3;
    padding: 14%;
    border-radius: 16px;
  }
  .board :global(svg) {
    width: 100%;
    height: auto;
  }
  .dark {
    background: #0e1a2b;
    color: #fff;
  }
  .light {
    background: #f5f1e8;
    color: #0e1a2b;
  }
  .yellow {
    background: #ffd42a;
    color: #0e1a2b;
  }
  .uses {
    display: grid;
    grid-template-columns: auto auto 1fr;
    gap: 24px;
    align-items: start;
    margin-top: 20px;
  }
  figure {
    display: grid;
    gap: 8px;
    justify-items: start;
  }
  figcaption {
    font-size: 12px;
    color: #5b6472;
  }
  .avatar {
    width: 120px;
    height: 120px;
    padding: 18px;
    border-radius: 50%;
    background: #0e1a2b;
  }
  .sizes {
    display: flex;
    align-items: end;
    gap: 14px;
    height: 120px;
    padding-bottom: 8px;
  }
  .sizes span {
    display: block;
  }
  .avatar :global(svg),
  .sizes :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .post {
    position: relative;
    width: 100%;
    max-width: 300px;
    aspect-ratio: 4 / 5;
    padding: 22px;
    border-radius: 12px;
    background: #0e1a2b;
    color: #fff;
  }
  .post p {
    font-size: 21px;
    font-weight: 800;
    line-height: 1.1;
    letter-spacing: -0.01em;
  }
  .watermark {
    position: absolute;
    right: 18px;
    bottom: 18px;
    width: 34%;
    color: #fff;
  }
  .watermark :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .marbles {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
    gap: 12px;
    margin-top: 20px;
  }
  .marbles article {
    display: grid;
    gap: 8px;
    align-content: start;
    padding: 16px;
    border-radius: 16px;
    background: #0e1a2b;
    color: #fff;
  }
  .marble-big {
    width: 70%;
    margin: 8px auto;
  }
  .marble-big :global(svg),
  .sizes.small :global(svg) {
    display: block;
    width: 100%;
    height: auto;
  }
  .sizes.small {
    height: auto;
    justify-content: center;
    padding: 0;
  }
  .marbles h3 {
    margin-top: 8px;
    font-size: 15px;
    font-weight: 800;
  }
  .marbles p {
    font-size: 13px;
    line-height: 1.4;
    color: #c4cad4;
  }
  .dl {
    justify-self: start;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
    background: #ffffff1a;
  }
  @media (max-width: 720px) {
    .boards {
      grid-template-columns: 1fr;
    }
    .uses {
      grid-template-columns: 1fr 1fr;
    }
    .uses figure:last-child {
      grid-column: 1 / -1;
    }
  }
</style>
