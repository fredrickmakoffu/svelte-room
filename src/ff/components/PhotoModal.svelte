<script>
  import Modal from "./Modal.svelte";

  export let photo;
  export let origin;
  export let onClose;
</script>

<Modal {origin} {onClose} label={photo.label || photo.caption || "photo"} let:close>
  <figure class="photo-open">
    <button class="close" data-autofocus on:click={close} aria-label="Close">✕</button>
    <img src={photo.full || photo.src} alt={photo.alt || photo.caption || photo.label || ""} />
    <figcaption>
      <span class="pg-kicker">{photo.label || "photo"}</span>
      {#if photo.caption}<p>{photo.caption}</p>{/if}
    </figcaption>
  </figure>
</Modal>
