import type { SongChoice } from "./songs";

/** Música del flyer, preparada en el navegador: empieza donde se eligió, a un volumen parejo y con salida suave. */
const RATE = 48_000, LOUD = 0.14, PEAK = 0.9;
let shared: AudioContext | undefined;
/** Uno solo para toda la pantalla. Safari pide despertarlo dentro del clic. */
export function audioContext(): AudioContext { shared ??= new AudioContext({ sampleRate: RATE }); if (shared.state === "suspended") void shared.resume(); return shared; }

/** Lee el archivo sin subirlo. Falla si no es audio. */
export const readAudio = async (data: ArrayBuffer) => new OfflineAudioContext(2, 1, RATE).decodeAudioData(data);

const loaded = new Map<string, Promise<AudioBuffer>>();
export function songAudio(id: string): Promise<AudioBuffer> {
  let audio = loaded.get(id);
  if (!audio) {
    audio = fetch(`/files/song/${id}`).then((r) => { if (!r.ok) throw new Error("No abre la canción"); return r.arrayBuffer(); }).then(readAudio);
    audio.catch(() => loaded.delete(id));
    loaded.set(id, audio);
  }
  return audio;
}

/** Cuánto subir o bajar para que todas suenen parecido, sin distorsionar. */
export function gainFor(channels: Float32Array[], from: number, until: number): number {
  let sum = 0, peak = 0, count = 0;
  for (const c of channels) for (let i = from; i < Math.min(until, c.length); i++) { sum += c[i] * c[i]; peak = Math.max(peak, Math.abs(c[i])); count++; }
  const level = Math.sqrt(sum / (count || 1));
  return peak < 0.001 ? 1 : Math.min(4, LOUD / level, PEAK / peak);
}
/** La canción del largo exacto del video. Si se acaba antes, vuelve al punto elegido. */
export async function soundtrack(song: Pick<SongChoice, "id" | "startAt">, seconds: number): Promise<AudioBuffer> {
  const audio = await songAudio(song.id), from = Math.min(song.startAt, Math.max(0, audio.duration - 1)), c = new OfflineAudioContext(2, Math.round(seconds * RATE), RATE);
  const source = c.createBufferSource(), volume = c.createGain(), channels = Array.from({ length: audio.numberOfChannels }, (_, i) => audio.getChannelData(i));
  const level = gainFor(channels, Math.floor(from * audio.sampleRate), Math.floor((from + seconds) * audio.sampleRate));
  source.buffer = audio; source.loop = true; source.loopStart = from; source.loopEnd = audio.duration;
  volume.gain.setValueAtTime(0, 0); volume.gain.linearRampToValueAtTime(level, 0.08); volume.gain.setValueAtTime(level, seconds - 1.2); volume.gain.linearRampToValueAtTime(0, seconds);
  source.connect(volume).connect(c.destination); source.start(0, from);
  return c.startRendering();
}
