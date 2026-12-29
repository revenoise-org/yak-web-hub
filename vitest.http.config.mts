import base from "./vitest.config.mjs";

/** Revisa la app ya encendida (npm run dev). PORT=3000 por defecto. */
export default { ...base, test: { include: ["tests/http/*.test.ts"], testTimeout: 30_000 } };
