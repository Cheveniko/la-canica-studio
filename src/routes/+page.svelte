<script lang="ts">
  import {
    backgrounds,
    clamp,
    cover,
    drawPost,
    formats,
    headlineLimit,
    isBold,
    layoutFor,
    height,
    sampleHeadline,
    templates,
    width,
  } from "$lib/templates";
  import type {
    Background,
    Crop,
    Format,
    Template,
    Tone,
  } from "$lib/templates";

  let selected = $state(0);
  let headline = $state("");
  let photo = $state<HTMLImageElement | null>(null);
  let filename = $state("");
  let canvas = $state<HTMLCanvasElement>();
  let crop = $state<Crop>({ x: 0, y: 0, zoom: 1 });
  let photoError = $state("");
  let exportError = $state("");
  let loading = $state(false);
  let pendingPhoto = 0;
  let drag: {
    id: number;
    x: number;
    y: number;
    cropX: number;
    cropY: number;
  } | null = null;
  const template = $derived(templates[selected]);
  let format = $state<Format>("post");
  const activeFormat = $derived<Format>(isBold(template) ? "post" : format);
  const canvasH = $derived(formats[activeFormat].height);
  const layout = $derived(layoutFor(template, activeFormat));
  const mainTemplates = templates.filter((t) => !isBold(t));
  const moreTemplates = templates.filter(isBold);
  let background = $state<Background | null>(null);
  let tone = $state<Tone | null>(null);
  const tones: { id: Tone; name: string }[] = [
    { id: "claro", name: "Claro" },
    { id: "oscuro", name: "Oscuro" },
  ];
  const activeBackground = $derived(
    background ?? backgrounds.find((b) => b.paper === template.paper),
  );

  // Canvas text only uses a web font once it is loaded, so load it up front and redraw.
  const fontsLoaded =
    typeof document === "undefined"
      ? Promise.resolve()
      : Promise.all(
          ["500", "600", "700", "800", "900"].map((w) =>
            document.fonts.load(`${w} 40px "Schibsted Grotesk"`),
          ),
        ).then(() => undefined, () => undefined);
  let fontsReady = $state(false);
  fontsLoaded.then(() => (fontsReady = true));

  $effect(() => {
    void fontsReady;
    if (canvas)
      drawPost(canvas, layout, headline.trim() || sampleHeadline, photo, crop, {
        background: background ?? undefined,
        tone: tone ?? undefined,
        canvasH,
      });
  });

  function thumbnail(
    node: HTMLCanvasElement,
    option: (typeof templates)[number],
  ) {
    const context = node.getContext("2d");
    context?.scale(node.width / width, node.height / height);
    const draw = () =>
      drawPost(node, option, sampleHeadline, null, { x: 0, y: 0, zoom: 1 });
    draw();
    fontsLoaded.then(draw);
  }

  function resetCrop() {
    drag = null;
    crop = { x: 0, y: 0, zoom: 1 };
  }

  let dragging = $state(false);

  function loadPhoto(event: Event) {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = "";
    if (file) openPhoto(file);
  }

  function dragOver(event: DragEvent) {
    if (!event.dataTransfer?.types.includes("Files")) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    dragging = true;
  }

  function dragLeave(event: DragEvent) {
    const zone = event.currentTarget as HTMLElement;
    if (!zone.contains(event.relatedTarget as Node | null)) dragging = false;
  }

  function dropPhoto(event: DragEvent) {
    event.preventDefault();
    dragging = false;
    const file = event.dataTransfer?.files[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      photoError = "Ese archivo no es una imagen. Prueba con JPG, PNG o WebP.";
      return;
    }
    openPhoto(file);
  }

  async function openPhoto(file: File) {
    const selection = ++pendingPhoto;
    const url = URL.createObjectURL(file);
    const image = new Image();
    loading = true;
    photoError = "";
    try {
      image.src = url;
      await image.decode();
      if (selection !== pendingPhoto) return;
      photo = image;
      filename = file.name;
      resetCrop();
    } catch {
      if (selection === pendingPhoto)
        photoError = "No se pudo abrir la foto. Prueba con JPG, PNG o WebP.";
    } finally {
      URL.revokeObjectURL(url);
      if (selection === pendingPhoto) loading = false;
    }
  }

  function startDrag(event: PointerEvent) {
    if (!photo || !canvas || event.button !== 0) return;
    const bounds = canvas.getBoundingClientRect();
    const box = layout.photo;
    const x = ((event.clientX - bounds.left) * width) / bounds.width;
    const y = ((event.clientY - bounds.top) * canvasH) / bounds.height;
    if (x < box.x || x > box.x + box.w || y < box.y || y > box.y + box.h)
      return;
    drag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      cropX: crop.x,
      cropY: crop.y,
    };
    canvas.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent) {
    if (!drag || drag.id !== event.pointerId || !photo || !canvas) return;
    const box = layout.photo;
    const bounds = canvas.getBoundingClientRect();
    const size = cover(box, photo, crop.zoom);
    const overflowX = (size.w - box.w) / 2;
    const overflowY = (size.h - box.h) / 2;
    if (overflowX > 0.01)
      crop.x = clamp(
        drag.cropX +
          ((event.clientX - drag.x) * width) / bounds.width / overflowX,
      );
    if (overflowY > 0.01)
      crop.y = clamp(
        drag.cropY +
          ((event.clientY - drag.y) * canvasH) / bounds.height / overflowY,
      );
  }

  function endDrag(event: PointerEvent) {
    if (drag?.id === event.pointerId) drag = null;
  }

  function renderPost(target: Format = activeFormat) {
    const out = document.createElement("canvas");
    out.width = width;
    out.height = formats[target].height;
    drawPost(out, layoutFor(template, target), headline.trim(), photo, crop, {
      background: background ?? undefined,
      tone: tone ?? undefined,
      canvasH: out.height,
    });
    return {
      png: out.toDataURL("image/png"),
      name: `la-canica-${template.id}-${target}.png`,
    };
  }

  function download(png: string, name: string) {
    const link = document.createElement("a");
    link.href = png;
    link.download = name;
    document.body.append(link);
    link.click();
    link.remove();
  }

  // Phones share through the native sheet (Instagram, "Save image" to Photos…);
  // desktops download the file.
  let canShare = $state(false);
  $effect(() => {
    const probe = new File([new Uint8Array(1)], "probe.png", { type: "image/png" });
    canShare =
      matchMedia("(pointer: coarse)").matches &&
      !!navigator.canShare?.({ files: [probe] });
  });

  type Status = "idle" | "working" | "done";
  let status = $state<Record<Format, Status>>({ post: "idle", historia: "idle" });
  const exportTargets = $derived<Format[]>(
    isBold(template) ? ["post"] : ["post", "historia"],
  );

  function toFile(png: string, name: string) {
    const bytes = Uint8Array.from(atob(png.slice(png.indexOf(",") + 1)), (c) =>
      c.charCodeAt(0),
    );
    return new File([bytes], name, { type: "image/png" });
  }

  function flash(target: Format) {
    status[target] = "done";
    setTimeout(() => (status[target] = "idle"), 1800);
  }

  // Must stay synchronous until navigator.share: iOS drops the user gesture otherwise.
  async function exportAs(target: Format) {
    if (!headline.trim() || status[target] === "working") return;
    exportError = "";
    status[target] = "working";
    try {
      const { png, name } = renderPost(target);
      if (canShare) {
        try {
          await navigator.share({ files: [toFile(png, name)] });
          flash(target);
          return;
        } catch (reason) {
          if (reason instanceof DOMException && reason.name === "AbortError") {
            status[target] = "idle";
            return;
          }
        }
      }
      download(png, name);
      flash(target);
    } catch {
      status[target] = "idle";
      exportError = "No se pudo preparar la imagen. Vuelve a intentarlo.";
    }
  }
</script>

{#snippet look(group: string)}
  {#if template.layout === "classic"}
    <fieldset>
      <legend>Tono</legend>
      <div class="tones">
        {#each tones as option (option.id)}
          {@const chosen = (tone ?? template.tone) === option.id}
          <label class="tone" class:chosen>
            <input
              class="sr-only"
              type="radio"
              name="tone-{group}"
              checked={chosen}
              onchange={() => (tone = option.id)}
            />
            <span
              class="tone-chip"
              style:background={template.tones[option.id].paper}
            ></span>
            {option.name}
          </label>
        {/each}
      </div>
    </fieldset>
  {/if}

  {#if template.layout === "statement"}
    <fieldset>
      <legend>Fondo</legend>
      <div class="backgrounds">
        {#each backgrounds as option (option.id)}
          <label
            class="swatch"
            class:chosen={activeBackground?.id === option.id}
            title={option.name}
          >
            <input
              class="sr-only"
              type="radio"
              name="background-{group}"
              checked={activeBackground?.id === option.id}
              onchange={() => (background = option)}
            />
            <span style:background={option.paper}></span>
            <small>{option.name}</small>
          </label>
        {/each}
      </div>
    </fieldset>
  {/if}

  <fieldset>
    <legend>Formato</legend>
    <div class="tones">
      {#each Object.entries(formats) as [id, option] (id)}
        {@const chosen = activeFormat === id}
        <label class="tone" class:chosen class:disabled={isBold(template)}>
          <input
            class="sr-only"
            type="radio"
            name="format-{group}"
            checked={chosen}
            disabled={isBold(template)}
            onchange={() => (format = id as Format)}
          />
          <span
            class="format-chip"
            class:story={id === "historia"}
            aria-hidden="true"
          ></span>
          {option.name}
          <small>{width}×{option.height}</small>
        </label>
      {/each}
    </div>
    {#if isBold(template)}
      <p class="hint">Esta plantilla solo está en formato post.</p>
    {/if}
  </fieldset>
{/snippet}

{#snippet choice(option: Template)}
  {@const index = templates.indexOf(option)}
  <label class="choice" class:chosen={selected === index}>
    <input
      class="sr-only"
      type="radio"
      name="template"
      value={index}
      bind:group={selected}
    />
    <canvas
      class="thumbnail"
      width="80"
      height="100"
      use:thumbnail={option}
      aria-hidden="true"
      style:background={option.paper}
    ></canvas>
    <span>{option.name}</span>
  </label>
{/snippet}

<svelte:head>
  <title>La Canica Studio</title>
  <meta
    name="description"
    content="Editor local de publicaciones para La Canica."
  />
</svelte:head>

<header class="top">
  <div class="bar">
    <div class="brand">
      <svg class="marble" viewBox="0 0 100 100" aria-hidden="true"
        ><mask id="brand-marble"
          ><circle cx="50" cy="50" r="50" fill="white" /><path
            d="M-5 50C28 26 62 66 105 40C62 86 28 38 -5 50Z"
            fill="black"
          /><circle cx="70" cy="24" r="5" fill="black" /><circle
            cx="80"
            cy="33"
            r="2.8"
            fill="black"
          /><circle cx="26" cy="76" r="3.5" fill="black" /></mask
        ><rect
          width="100"
          height="100"
          fill="var(--color-celeste)"
          mask="url(#brand-marble)"
        /></svg
      ><strong>La Canica</strong
      ><span class="brand-divider"></span><span>Studio</span>
    </div>
    <span class="account">@lacanica.ec</span>
  </div>
</header>

<main class="editor">
  <h1 class="sr-only">Nueva publicación</h1>

  <section class="pane content" aria-label="Contenido">
    <div class="field">
      <div class="label-row">
        <label for="headline">Titular</label><span
          >{headline.length}/{headlineLimit}</span
        >
      </div>
      <textarea
        id="headline"
        bind:value={headline}
        maxlength={headlineLimit}
        rows="3"
        placeholder="Escribe el titular…"></textarea>
      <p class="hint">Pon *asteriscos* alrededor de palabras para resaltarlas.</p>
    </div>

    <div class="field">
      <span class="field-title">Fotografía</span>
      <label
        class="upload"
        class:dragging
        ondragover={dragOver}
        ondragleave={dragLeave}
        ondrop={dropPhoto}
      >
        <input
          class="sr-only"
          type="file"
          accept="image/*"
          onchange={loadPhoto}
        />
        <span class="plus" aria-hidden="true">+</span>
        <span class="file-text"
          ><strong>{photo ? "Cambiar foto" : "Seleccionar foto"}</strong
          ><small
            >{loading
              ? "Abriendo…"
              : dragging
                ? "Suelta la foto aquí"
                : filename || "Desde tu galería o arrastra una foto"}</small
          ></span
        >
      </label>
    </div>

    {#if photo}
      <fieldset class="crop">
        <legend class="legend-row">
          Encuadre
          <button type="button" class="reset" onclick={resetCrop}
            >Restablecer</button
          >
        </legend>
        <label for="zoom"
          >Zoom <output>{Math.round(crop.zoom * 100)} %</output></label
        >
        <input
          id="zoom"
          type="range"
          min="1"
          max="3"
          step="0.01"
          bind:value={crop.zoom}
        />
        <div class="crop-axes">
          <div>
            <label for="horizontal">Horizontal</label><input
              id="horizontal"
              type="range"
              min="-1"
              max="1"
              step="0.01"
              bind:value={crop.x}
            />
          </div>
          <div>
            <label for="vertical">Vertical</label><input
              id="vertical"
              type="range"
              min="-1"
              max="1"
              step="0.01"
              bind:value={crop.y}
            />
          </div>
        </div>
      </fieldset>
    {/if}
    {#if photoError}<p class="error" role="alert">{photoError}</p>{/if}
  </section>

  <section class="preview" aria-labelledby="preview-title">
    <div class="preview-header">
      <h2 id="preview-title">Vista previa</h2>
      <span>{width} × {canvasH} px</span>
    </div>
    <div
      class="stage"
      class:dragging
      ondragover={dragOver}
      ondragleave={dragLeave}
      ondrop={dropPhoto}
      role="region"
      aria-label="Vista previa: suelta una foto para usarla"
    >
      <canvas
        class="post"
        class:story={activeFormat === "historia"}
        bind:this={canvas}
        {width}
        height={canvasH}
        class:movable={photo !== null}
        onpointerdown={startDrag}
        onpointermove={moveDrag}
        onpointerup={endDrag}
        onpointercancel={endDrag}
        onlostpointercapture={endDrag}
        aria-label={template.name +
          ": " +
          (headline.trim() || sampleHeadline)}
      ></canvas>
    </div>
    <div class="actions">
      {#if exportError}<p class="error" role="alert">{exportError}</p>{/if}
      <div class="action-row">
        {#each exportTargets as target (target)}
          {@const label = target === "post" ? "post" : "historia"}
          <button
            type="button"
            class="action"
            class:primary={target === activeFormat}
            class:done={status[target] === "done"}
            onclick={() => exportAs(target)}
            disabled={!headline.trim() || loading}
            aria-live="polite"
          >
            {#if status[target] === "done"}
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              {canShare ? "Listo" : "Descargado"}
            {:else if status[target] === "working"}
              Preparando…
            {:else}
              {#if canShare}
                <svg viewBox="0 0 24 24" aria-hidden="true"
                  ><path d="M12 15V3.5M7.5 8 12 3.5 16.5 8M5 12v7.5h14V12" /></svg
                >
                Compartir {label}
              {:else}
                <svg viewBox="0 0 24 24" aria-hidden="true"
                  ><path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5M5 19.5h14" /></svg
                >
                Descargar {label}
              {/if}
            {/if}
          </button>
        {/each}
      </div>
    </div>
  </section>

  <section class="pane design" aria-label="Diseño">
    <fieldset>
      <legend>Plantilla</legend>
      <div class="templates">
        {#each mainTemplates as option (option.id)}
          {@render choice(option)}
        {/each}
      </div>
      <details class="more" open={isBold(template)}>
        <summary>Más plantillas</summary>
        <div class="templates">
          {#each moreTemplates as option (option.id)}
            {@render choice(option)}
          {/each}
        </div>
      </details>
    </fieldset>

    {@render look("main")}
  </section>
</main>

<style>
  .top {
    border-bottom: 1px solid var(--color-linea);
    background: var(--color-papel);
  }
  .bar {
    height: 52px;
    padding-inline: 18px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 9px;
    color: var(--color-grafito);
    font-size: 14px;
  }
  .brand strong {
    color: var(--color-tinta);
    font-size: 16px;
    letter-spacing: -0.03em;
  }
  .marble {
    width: 24px;
    height: 24px;
    flex: none;
  }
  .brand-divider {
    height: 16px;
    width: 1px;
    background: var(--color-linea);
  }
  .account,
  .preview-header span,
  .label-row span {
    color: var(--color-grafito);
    font-size: 12px;
    white-space: nowrap;
  }

  /* Mobile: content → preview → design, actions pinned to the bottom. */
  .editor {
    display: grid;
    gap: 20px;
    padding: 18px 18px calc(96px + env(safe-area-inset-bottom));
  }
  .pane {
    display: grid;
    align-content: start;
    gap: 18px;
    min-width: 0;
  }
  fieldset {
    display: grid;
    gap: 8px;
    border: 0;
    padding: 0;
    margin: 0;
    min-width: 0;
  }
  legend,
  .label-row label,
  .field-title,
  h2 {
    font-size: 13px;
    font-weight: 750;
    margin: 0;
  }
  legend {
    float: left;
    width: 100%;
  }
  .label-row,
  .field-title {
    margin-bottom: 8px;
  }
  .label-row,
  .legend-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
  .field-title {
    display: block;
  }

  textarea {
    display: block;
    width: 100%;
    padding: 10px 12px;
    border: 1px solid var(--color-linea);
    border-radius: 8px;
    background: var(--color-blanco);
    color: inherit;
    font-size: 16px;
    line-height: 1.35;
    resize: vertical;
    min-height: 70px;
  }
  textarea::placeholder {
    color: var(--color-grafito);
  }
  .hint {
    margin-top: 6px;
    color: var(--color-grafito);
    font-size: 12px;
  }
  .upload {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 52px;
    padding: 7px 10px;
    border: 1px dashed var(--color-grafito);
    border-radius: 8px;
    cursor: pointer;
  }
  .upload.dragging {
    border-style: solid;
    border-color: var(--color-celeste-hondo);
    background: var(--color-celeste-vidrio);
  }
  .upload:focus-within {
    outline: 2px solid var(--color-celeste-hondo);
    outline-offset: 3px;
  }
  .plus {
    display: grid;
    place-items: center;
    background: var(--color-celeste-vidrio);
    border-radius: 6px;
    width: 32px;
    height: 32px;
    flex: none;
    font-size: 20px;
  }
  .file-text {
    min-width: 0;
    flex: 1;
  }
  .file-text strong,
  .file-text small {
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 13px;
  }
  .file-text small {
    color: var(--color-grafito);
    font-size: 11px;
    margin-top: 2px;
  }

  .crop {
    gap: 4px;
  }
  .crop label {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
  }
  .crop input {
    width: 100%;
    min-height: 26px;
    accent-color: var(--color-celeste-hondo);
  }
  .crop-axes {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
  }
  .reset {
    min-height: 32px;
    color: var(--color-grafito);
    text-decoration: underline;
    font-size: 12px;
  }
  .error {
    color: var(--color-error);
    font-size: 13px;
  }

  .templates {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
  }
  .choice {
    display: grid;
    justify-items: center;
    gap: 5px;
    padding: 8px 2px 6px;
    border: 1px solid var(--color-linea);
    border-radius: 8px;
    font-size: 11px;
    font-weight: 700;
    text-align: center;
    line-height: 1.15;
    cursor: pointer;
    background: var(--color-blanco);
  }
  .choice.chosen {
    background: var(--color-celeste-vidrio);
    border-color: var(--color-celeste-hondo);
  }
  .choice:focus-within {
    outline: 2px solid var(--color-celeste-hondo);
    outline-offset: 3px;
  }
  .thumbnail {
    display: block;
    width: 36px;
    height: 45px;
    border-radius: 2px;
    box-shadow: 0 0 0 1px #0b122020;
  }
  .more summary {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 32px;
    color: var(--color-grafito);
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
    list-style: none;
  }
  .more summary::-webkit-details-marker {
    display: none;
  }
  .more summary::before {
    content: "›";
    font-size: 17px;
    line-height: 1;
    transition: transform 0.15s ease-out;
  }
  .more[open] summary::before {
    transform: rotate(90deg);
  }
  .more .templates {
    margin-top: 4px;
  }

  .tones {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }
  .tone {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 40px;
    padding: 6px 10px;
    border: 1px solid var(--color-linea);
    border-radius: 8px;
    background: var(--color-blanco);
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
  }
  .tone.chosen {
    border-color: var(--color-celeste-hondo);
    background: var(--color-celeste-vidrio);
  }
  .tone:focus-within {
    outline: 2px solid var(--color-celeste-hondo);
    outline-offset: 3px;
  }
  .tone small {
    margin-left: auto;
    color: var(--color-grafito);
    font-size: 10px;
    font-weight: 500;
  }
  .tone.disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .format-chip {
    width: 14px;
    height: 18px;
    border-radius: 3px;
    box-shadow: inset 0 0 0 1.5px var(--color-tinta);
  }
  .format-chip.story {
    width: 11px;
    height: 20px;
  }
  .tone-chip {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #0b122033;
  }
  .backgrounds {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    gap: 4px;
  }
  .swatch {
    display: grid;
    justify-items: center;
    gap: 4px;
    cursor: pointer;
  }
  .swatch span {
    width: 100%;
    max-width: 34px;
    aspect-ratio: 1;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px #0b122026;
  }
  .swatch small {
    font-size: 10px;
    color: var(--color-grafito);
  }
  .swatch.chosen span {
    box-shadow:
      0 0 0 2px var(--color-blanco),
      0 0 0 4px var(--color-celeste-hondo);
  }
  .swatch.chosen small {
    color: var(--color-tinta);
    font-weight: 700;
  }
  .swatch:focus-within span {
    outline: 2px solid var(--color-celeste-hondo);
    outline-offset: 5px;
  }

  .preview {
    display: flex;
    flex-direction: column;
    min-width: 0;
    border: 1px solid var(--color-linea);
    border-radius: 12px;
    overflow: hidden;
    background: var(--color-blanco);
  }
  .preview-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 10px 14px;
  }
  .stage {
    display: grid;
    place-items: center;
    padding: 14px;
    background: var(--color-papel);
  }
  .stage.dragging {
    background: var(--color-celeste-vidrio);
    box-shadow: inset 0 0 0 2px var(--color-celeste-hondo);
  }
  .post {
    display: block;
    width: min(100%, 360px);
    height: auto;
    box-shadow: 0 5px 19px #0b122022;
  }
  .post.story {
    width: min(100%, 300px);
  }
  .post.movable {
    cursor: grab;
    touch-action: none;
  }
  .post.movable:active {
    cursor: grabbing;
  }
  .actions {
    position: fixed;
    inset: auto 0 0;
    z-index: 10;
    display: grid;
    gap: 6px;
    padding: 10px 18px calc(10px + env(safe-area-inset-bottom));
    border-top: 1px solid var(--color-linea);
    background: var(--color-blanco);
  }
  .action-row {
    display: flex;
    gap: 8px;
  }
  .action {
    flex: 1;
    background: var(--color-blanco);
    color: var(--color-celeste-hondo);
    border: 1px solid var(--color-celeste-hondo);
    min-width: 0;
    min-height: 46px;
    padding: 7px 10px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    white-space: nowrap;
  }
  .action.primary {
    background: var(--color-celeste-hondo);
    color: #fff;
    border-color: transparent;
  }
  .action {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    transition:
      background-color 0.15s ease-out,
      color 0.15s ease-out,
      transform 0.1s ease-out;
  }
  .action:active:not(:disabled) {
    transform: scale(0.97);
  }
  .action svg {
    width: 18px;
    height: 18px;
    flex: none;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .action.done {
    background: var(--color-tinta);
    color: var(--color-blanco);
    border-color: transparent;
  }
  @media (prefers-reduced-motion: reduce) {
    .action {
      transition: none;
    }
    .action:active:not(:disabled) {
      transform: none;
    }
  }
  .action:disabled {
    color: var(--color-grafito);
    background: var(--color-linea);
    border-color: transparent;
  }

  @media (min-width: 1024px) {
    .bar {
      padding-inline: 24px;
    }
    .editor {
      grid-template-columns: 320px minmax(0, 1fr);
      grid-template-rows: auto 1fr;
      grid-template-areas:
        "content preview"
        "design preview";
      gap: 20px 28px;
      padding: 20px 24px;
    }
    .content {
      grid-area: content;
    }
    .design {
      grid-area: design;
    }
    .preview {
      grid-area: preview;
      position: sticky;
      top: 20px;
      height: calc(100dvh - 53px - 40px);
    }
    .stage {
      flex: 1;
      min-height: 0;
      container-type: size;
    }
    .post {
      width: min(100cqw, 80cqh);
    }
    .post.story {
      width: min(100cqw, 56.25cqh);
    }
    .actions {
      position: static;
      padding: 12px 14px;
    }
  }

  /* Wide screens: three columns locked to the viewport; side panes scroll only if needed. */
  @media (min-width: 1280px) {
    .editor {
      height: calc(100dvh - 53px);
      grid-template-columns: 320px minmax(0, 1fr) 300px;
      grid-template-rows: minmax(0, 1fr);
      grid-template-areas: "content preview design";
      padding-block: 0;
    }
    .pane {
      overflow-y: auto;
      padding-block: 20px;
    }
    .preview {
      position: static;
      height: auto;
      margin-block: 20px;
    }
  }
</style>
