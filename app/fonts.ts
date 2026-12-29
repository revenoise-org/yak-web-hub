import { DM_Sans, Outfit } from "next/font/google";

const heading = Outfit({ variable: "--font-outfit", subsets: ["latin", "latin-ext"], weight: ["700", "800"] });
const sans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin", "latin-ext"] });

export const fontVariables = `${heading.variable} ${sans.variable}`;
