import { beforeEach, describe, expect, test, vi } from "vitest";
import { detectAudio } from "@/lib/files";
import { cleanFlyers } from "@/lib/flyers/settings";
import { cleanSong, songFor } from "@/lib/flyers/songs";
import { gainFor } from "@/lib/flyers/sound";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

const fields = { name: "Canción de ejemplo", mood: "party", startAt: 20, source: "Tienda inventada, 123" };
const mp3 = (size = 5000) => new File([new Uint8Array(Buffer.concat([Buffer.from("ID3"), Buffer.alloc(size)]))], "cancion.mp3");
const pdf = () => new File(["%PDF-1.4 ejemplo"], "licencia.pdf");

describe("canciones", () => {
  test("se reconocen por su contenido, no por su nombre", () => {
    const b = (s: string) => detectAudio(Buffer.from(s, "latin1"));
    expect([b("ID3\x04"), b("\xff\xfb\x90"), b("\0\0\0 ftypM4A "), b("RIFF0000WAVE"), b("%PDF-1.4"), b("\xff\xd8\xff"), b("<svg>")]).toEqual(["audio/mpeg", "audio/mpeg", "audio/mp4", "audio/wav", null, null, null]);
  });
  test("el inicio siempre deja canción; sin nombre o licencia no pasa", () => {
    expect(cleanSong({ ...fields, startAt: 500 }, 60)?.startAt).toBe(50);
    for (const bad of [{ name: " " }, { source: "" }, { mood: "otro" }, { startAt: "x" }]) expect(cleanSong({ ...fields, ...bad }, 60)).toBeNull();
  });
  test("se elige por ambiente, siempre la misma, y se respeta la escogida", () => {
    const songs = [{ id: "a", mood: "calm" as const }, { id: "b", mood: "party" as const }, { id: "c", mood: "party" as const }];
    expect(songFor(songs, "fiesta", "night")?.mood).toBe("party");
    expect(songFor(songs, "fiesta", "night")).toBe(songFor(songs, "fiesta", "night"));
    expect([songFor(songs, "yoga", "day")?.id, songFor(songs, "x", "night", "a")?.id, songFor(songs, "x", "night", "none"), songFor([], "x", "day")]).toEqual(["a", "a", undefined, undefined]);
    expect(songFor(songs, "x", "calm", "borrada")?.id).toBe("a");
  });
  test("volumen parejo sin distorsionar", () => {
    const wave = (level: number) => Float32Array.from({ length: 1000 }, (_, i) => Math.sin(i / 5) * level);
    expect(0.05 * gainFor([wave(0.05)], 0, 1000)).toBeCloseTo(0.198, 2);
    expect(0.8 * gainFor([wave(0.8)], 0, 1000)).toBeCloseTo(0.198, 2);
    expect(gainFor([new Float32Array(100)], 0, 100)).toBe(1);
  });
  test("los flyers solo guardan canciones que existen", () => {
    expect(cleanFlyers({ music: { week: "s1", "day-3": "none", yoga: "ajena", otra: "s1" } }, [], ["yoga"], ["s1"])?.music).toEqual({ week: "s1", "day-3": "none" });
  });
});

describe("biblioteca", () => {
  let m: typeof import("@/lib/data/songs");
  beforeEach(async () => { freshData(); m = await import("@/lib/data/songs"); });
  test("sin comprobante no entra; límites de tipo, peso y duración", async () => {
    as("super");
    expect(await m.addSong(fields, 90, mp3())).toEqual({ error: "proof" });
    expect(await m.addSong(fields, 90, mp3(), new File(["hola"], "x.pdf"))).toEqual({ error: "proof" });
    expect(await m.addSong(fields, 90, pdf(), pdf())).toEqual({ error: "type" });
    expect(await m.addSong(fields, 90, mp3(12.1 * 1024 * 1024), pdf())).toEqual({ error: "size" });
    expect(await m.addSong(fields, 5, mp3(), pdf())).toEqual({ error: "length" });
    expect(await m.addSong({ ...fields, source: "" }, 90, mp3(), pdf())).toEqual({ error: "fields" });
    expect(await m.listSongs()).toEqual([]);
  });
  test("solo Super admin la cambia; los demás oyen la canción pero no ven la licencia", async () => {
    as("super");
    expect(await m.addSong(fields, 90, mp3(), pdf())).toEqual({ ok: true });
    const [song] = await m.listSongs();
    as("reader");
    expect(await m.listSongChoices()).toEqual([{ id: song.id, name: fields.name, mood: "party", startAt: 20, duration: 90 }]);
    expect((await m.openSong(song.id, false))?.info.type).toBe("audio/mpeg");
    expect(await m.openSong(song.id, true)).toBeNull();
    for (const f of [() => m.listSongs(), () => m.addSong(fields, 90, mp3(), pdf()), () => m.saveSong(song.id, fields), () => m.deleteSong(song.id)]) await expect(f()).rejects.toThrow("Sin permiso");
    as("super");
    expect((await m.openSong(song.id, true))?.info.name).toBe("licencia.pdf");
    expect(await m.saveSong(song.id, { ...fields, startAt: 30 })).toBe(true);
    expect((await m.listSongs())[0].startAt).toBe(30);
    await m.deleteSong(song.id);
    expect([await m.listSongs(), await m.openSong(song.id, false)]).toEqual([[], null]);
  });
});
