import { BufferTarget, CanvasSource, Mp4OutputFormat, Output } from "mediabunny";
import { drawFlyer, durationOf, FPS, HEIGHT, WIDTH, type Flyer, type FlyerStyle } from "./draw";

/** El flyer como MP4 (H.264), hecho en este navegador: nada se manda a otro servicio. */
export async function flyerVideo(flyer: Flyer, style: FlyerStyle, onProgress?: (done: number) => void): Promise<Blob> {
  const canvas = new OffscreenCanvas(WIDTH, HEIGHT), c = canvas.getContext("2d", { alpha: false })!, target = new BufferTarget();
  const output = new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }), video = new CanvasSource(canvas, { codec: "avc", bitrate: 9_000_000 });
  output.addVideoTrack(video, { frameRate: FPS });
  await output.start();
  const frames = Math.round(durationOf(flyer) * FPS);
  for (let i = 0; i < frames; i++) { drawFlyer(c, flyer, style, i / FPS); await video.add(i / FPS, 1 / FPS); onProgress?.((i + 1) / frames); }
  await output.finalize();
  return new Blob([target.buffer!], { type: "video/mp4" });
}
