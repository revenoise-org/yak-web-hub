export type FileType = "image/jpeg" | "image/png" | "image/webp" | "image/gif" | "application/pdf" | "video/mp4" | "video/webm";

/** Tipo real según los primeros bytes: el nombre y lo que diga el navegador no son de fiar. */
export function detectFile(data: Buffer): FileType | null {
  const text = (from: number, to: number) => data.toString("latin1", from, to);
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (text(0, 8) === "\x89PNG\r\n\x1a\n") return "image/png";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WEBP") return "image/webp";
  if (/^GIF8[79]a/.test(text(0, 6))) return "image/gif";
  if (text(0, 5) === "%PDF-") return "application/pdf";
  if (text(4, 8) === "ftyp" && /^(mp4|iso|avc1|M4V|dash|MSNV)/.test(text(8, 12))) return "video/mp4";
  if (data.length >= 4 && data.readUInt32BE(0) === 0x1a45dfa3) return "video/webm";
  return null;
}

export type AudioType = "audio/mpeg" | "audio/mp4" | "audio/wav";
/** MP3, M4A o WAV, también por sus primeros bytes. */
export function detectAudio(data: Buffer): AudioType | null {
  const text = (from: number, to: number) => data.toString("latin1", from, to);
  if (text(0, 3) === "ID3" || (data[0] === 0xff && (data[1] & 0xe0) === 0xe0 && (data[1] & 0x06) !== 0)) return "audio/mpeg";
  if (text(4, 8) === "ftyp" && /^(M4A|mp4|iso)/.test(text(8, 12))) return "audio/mp4";
  if (text(0, 4) === "RIFF" && text(8, 12) === "WAVE") return "audio/wav";
  return null;
}
