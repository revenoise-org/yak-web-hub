import { AudioBufferSource, BufferTarget, canEncodeAudio, canEncodeVideo, CanvasSource, Mp4OutputFormat, Output } from "mediabunny";
import { drawFlyer, durationOf, FPS, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "./draw";

const BITRATE = 9_000_000;
export const canMakeVideo = () => canEncodeVideo("avc", { width: WIDTH, height: HEIGHT, bitrate: BITRATE });

/** No todos los navegadores que hacen video saben guardar la música. */
export const canAddMusic = () => canEncodeAudio("aac", { numberOfChannels: 2, sampleRate: 48_000, bitrate: 192_000 });

/** El flyer como MP4 (H.264), hecho en este navegador: nada se manda a otro servicio. `null`: se detuvo. */
export async function flyerVideo(flyer: Flyer, style: FlyerStyle, onProgress?: (done: number) => void, stopped?: () => boolean, sound?: AudioBuffer): Promise<Blob | null> {
  const canvas = new OffscreenCanvas(WIDTH, HEIGHT), c = canvas.getContext("2d", { alpha: false })!, target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }), video = new CanvasSource(canvas, { codec: "avc", bitrate: BITRATE });
  output.addVideoTrack(video, { frameRate: FPS });
  const music = sound && new AudioBufferSource({ codec: "aac", bitrate: 192_000 });
  if (music) output.addAudioTrack(music);
  await output.start();
  if (music) { await music.add(sound); music.close(); }
  const frames = Math.round(durationOf(flyer) * FPS);
  for (let i = 0; i < frames; i++) { if (stopped?.()) { await output.cancel(); return null; } drawFlyer(c, flyer, style, i / FPS); await video.add(i / FPS, 1 / FPS); onProgress?.((i + 1) / frames); }
  await output.finalize();
  return new Blob([target.buffer!], { type: "video/mp4" });
}
