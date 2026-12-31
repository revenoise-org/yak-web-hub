import { Inter, Lato, Merriweather, Montserrat, Nunito, Open_Sans, Outfit, Playfair_Display, Poppins, Raleway, Roboto } from "next/font/google";
import { fontVariables } from "@/app/fonts";

/** Letras que se pueden elegir en Settings → Apariencia (`lib/hub/fonts.ts`). Sin `preload`: cada navegador baja solo las que están en uso. */
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"], preload: false });
const roboto = Roboto({ variable: "--font-roboto", subsets: ["latin", "latin-ext"], preload: false });
const openSans = Open_Sans({ variable: "--font-open-sans", subsets: ["latin", "latin-ext"], preload: false });
const lato = Lato({ variable: "--font-lato", subsets: ["latin", "latin-ext"], weight: ["400", "700", "900"], preload: false });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin", "latin-ext"], preload: false });
const poppins = Poppins({ variable: "--font-poppins", subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700", "800"], preload: false });
const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin", "latin-ext"], preload: false });
const raleway = Raleway({ variable: "--font-raleway", subsets: ["latin", "latin-ext"], preload: false });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin", "latin-ext"], preload: false });
const merriweather = Merriweather({ variable: "--font-merriweather", subsets: ["latin", "latin-ext"], preload: false });
/** La de la web solo trae los gruesos de título; para usarla en textos hacen falta los demás. */
const outfit = Outfit({ variable: "--font-outfit-full", subsets: ["latin", "latin-ext"], preload: false });

export const hubFontVariables = [fontVariables, ...[inter, roboto, openSans, lato, montserrat, poppins, nunito, raleway, playfair, merriweather, outfit].map((f) => f.variable)].join(" ");
