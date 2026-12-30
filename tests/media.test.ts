import sharp from "sharp";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { as, freshData } from "./setup";
import { mocks } from "./mocks";
import { isMediaFile, MEDIA_RULES, mediaFileName, mediaTopic } from "@/lib/web/media-rules";

vi.mock("next/headers", () => mocks.headers);
vi.mock("next/cache", () => mocks.cache);
vi.mock("next/navigation", () => mocks.navigation);
vi.mock("react", async (original) => ({ ...(await original<object>()), cache: (f: unknown) => f }));

let editor: typeof import("@/lib/data/editor");
beforeEach(async () => { freshData(); as("super"); editor = await import("@/lib/data/editor"); });
const saveMedia = (file: File, about?: string) => editor.saveMedia(file, about);

/** Foto con mucho detalle: es lo que más pesa. */
const noisy = async (width: number, height: number) => {
  const raw = Buffer.alloc(width * height * 3);
  for (let i = 0; i < raw.length; i++) raw[i] = (i * 7919 + ((i * i) >> 7)) & 255;
  return new File([new Uint8Array(await sharp(raw, { raw: { width, height, channels: 3 } }).blur(1.2).jpeg({ quality: 90 }).toBuffer())], "IMG_2034.jpg", { type: "image/jpeg" });
};

describe("nombres para buscadores", () => {
  test("salen de lo que se ve, sin acentos ni ruido", () => {
    expect(mediaTopic("Yoga en el muelle.JPG")).toBe("yoga-en-el-muelle");
    expect(mediaTopic("Habitación Suite Yak Bacalar")).toBe("habitacion-suite");
    for (const noise of ["IMG_2034.jpg", "DSC00012.JPG", "WhatsApp Image 2026-12-30 at 10.22.11.jpeg", "20261230.png", ""]) expect(mediaTopic(noise), noise).toBe("");
    expect(mediaTopic("a".repeat(30) + " " + "palabra ".repeat(20)).length).toBeLessThanOrEqual(50);
  });
  test("solo se leen archivos con nombre válido", () => {
    expect(mediaFileName("", 1, "webp")).toBe("yak-bacalar-hostal-001.webp");
    for (const ok of ["yak-bacalar-yoga-en-el-muelle-012.webp", "yak-bacalar-hostal-1000.mp4", "123e4567-e89b-12d3-a456-426614174000.webp"]) expect(isMediaFile(ok), ok).toBe(true);
    for (const bad of ["../secret.key", "yak-bacalar-..-001.webp", "yak-bacalar-x-001.svg", "secret.key", "yak-bacalar-a/b-001.webp"]) expect(isMediaFile(bad), bad).toBe(false);
  });
});

describe("al subir", () => {
  test("la foto se aligera y se numera sin repetir, aunque suban dos a la vez", async () => {
    const file = await noisy(3000, 2000);
    const saved = await Promise.all([saveMedia(file, "Atardecer en el muelle"), saveMedia(file, "Atardecer en el muelle")]);
    const urls = saved.map((m) => ("url" in m ? m.url : m.error)).sort();
    expect(urls).toEqual(["/media/yak-bacalar-atardecer-en-el-muelle-001.webp", "/media/yak-bacalar-atardecer-en-el-muelle-002.webp"]);
    const data = await editor.readMedia("yak-bacalar-atardecer-en-el-muelle-001.webp");
    expect(data!.length).toBeLessThanOrEqual(MEDIA_RULES.image.target);
  });
  test("rechaza lo muy chico, lo muy pesado y lo que no es foto ni video", async () => {
    expect(await saveMedia(await noisy(400, 300))).toEqual({ error: "small" });
    expect(await saveMedia(new File([new Uint8Array(MEDIA_RULES.image.maxUpload + 1)], "a.jpg", { type: "image/jpeg" }))).toEqual({ error: "size" });
    const mp4 = new Uint8Array(MEDIA_RULES.video.maxUpload + 1);
    mp4.set([0, 0, 0, 24, ...Buffer.from("ftypisom")]);
    expect(await saveMedia(new File([mp4], "a.mp4", { type: "video/mp4" }))).toEqual({ error: "video_size" });
    expect(await saveMedia(new File(["hola"], "a.jpg", { type: "image/jpeg" }))).toEqual({ error: "type" });
  });
});
