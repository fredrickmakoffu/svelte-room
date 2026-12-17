import { RoomAudio } from "./audio.js";
export const sfx = (n, ...a) => {
  if (RoomAudio[n]) RoomAudio[n](...a);
};
