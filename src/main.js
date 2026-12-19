import "./ff/styles/tokens.css";
import "./ff/styles/components.css";
import "./ff/styles/room.scss";
import "./ff/styles/shadows.css";
import "./ff/styles/desktop.css";
import "./ff/styles/kit.css";
import App from "./App.svelte";

const app = new App({
  target: document.getElementById("app"),
});

export default app;
