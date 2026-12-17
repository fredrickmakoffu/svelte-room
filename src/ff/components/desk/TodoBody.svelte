<script>
  import { sfx } from "../../lib/sfx.js";
  export let it;
  export let onOpen = null; // passed to every body; unused here
  let tasks = it.tasks.map((t) => ({ ...t }));
  const toggle = (i) => {
    sfx("bloop", tasks[i].done ? 380 : 760);
    tasks[i].done = !tasks[i].done;
  };
</script>

<div class="dk-todo">
  {#each tasks as x, i}
    <button class={"dk-task" + (x.done ? " done" : "")} aria-pressed={x.done} on:click={() => toggle(i)}>
      <span class="dk-box">{x.done ? "x" : " "}</span><span class="dk-tt">{x.text}</span>
    </button>
  {/each}
</div>
