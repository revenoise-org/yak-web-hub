/** Con estas tres variables la app usa la base y el acceso real. Sin ellas: archivos locales y acceso simulado. */
const read = (name: string) => process.env[name]?.trim() ?? "";
export const supabaseEnv = () => ({ url: read("SUPABASE_URL").replace(/\/$/, ""), publishable: read("SUPABASE_PUBLISHABLE_KEY"), /** Pasa por encima de los permisos: solo en el servidor. */ secret: read("SUPABASE_SECRET_KEY") });

export function usesBase(): boolean {
  const found = Object.values(supabaseEnv()).filter(Boolean).length;
  // A medias no se adivina: guardaría en un lugar distinto al esperado.
  if (found && found < 3) throw new Error("Faltan datos de Supabase: SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY y SUPABASE_SECRET_KEY van juntas");
  return found === 3;
}
/** La sesión no se puede leer desde el navegador; solo la usa el servidor. */
export const sessionCookie = { httpOnly: true, sameSite: "lax", path: "/", secure: !!process.env.VERCEL } as const;
