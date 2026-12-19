// Ambient browser globals used by the SoundCloud widget and WebAudio shim.
interface Window {
  SC?: any;
  webkitAudioContext?: typeof AudioContext;
}
