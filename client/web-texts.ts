import type { WebLang } from "@/lib/data/types";

/** Frases de la web que hablan de esta casa. Los textos generales están en `lib/i18n/web`. Al cambiar una, cambia los 7 idiomas. */
export interface HouseTexts {
  /** Día sin actividades. */ freeDay: string;
  /** Pie de página. Estos dos solo son el texto inicial: después se cambian en el Hub. */ goodbye: string; about: string; reception: string;
  /** Vista de las habitaciones (`lagoon`) y paseos, en la lista de servicios. */ view: string; tours: string;
  /** Cuánto se cobra al cancelar una reserva directa. Debe decir lo mismo que Cloudbeds. */ cancel: string;
  /** El mapa, para quien no lo ve. */ mapAlt: string; mapLabel: string; /** Nombres de `SIGHTS` en `client/map.ts`. */ places: Record<string, string>;
}

export const houseTexts: Record<WebLang, HouseTexts> = {
  en: {
    cancel: "If you cancel one day before arrival, the first night is charged. If you cancel on the day of arrival, the whole stay is charged.", freeDay: "A free day for the lagoon.",
    goodbye: "See you at the lagoon?", about: "A social hostel with its own dock on the Lagoon of Seven Colors.", reception: "Reception is open 24 hours.",
    view: "Lagoon view", tours: "Lagoon tours",
    mapAlt: "Drawn map: The Yak sits on the waterfront boulevard, between streets 24 and 26, right on the lagoon.", mapLabel: "Map of Bacalar",
    places: { fort: "Fort of San Felipe", pirates: "Pirates' Canal", black: "Cenote Negro", blue: "Cenote Azul", ado: "ADO bus station" },
  },
  es: {
    cancel: "Si cancelas un día antes de tu llegada, se cobra la primera noche. Si cancelas el mismo día, se cobra la estancia completa.", freeDay: "Día libre para la laguna.",
    goodbye: "¿Nos vemos en la laguna?", about: "Un hostal social con muelle propio en la Laguna de los 7 Colores.", reception: "La recepción está abierta las 24 horas.",
    view: "Vista a la laguna", tours: "Tours por la laguna",
    mapAlt: "Mapa dibujado: The Yak está en el boulevard costero, entre las calles 24 y 26, a la orilla de la laguna.", mapLabel: "Mapa de Bacalar",
    places: { fort: "Fuerte de San Felipe", pirates: "Canal de los Piratas", black: "Cenote Negro", blue: "Cenote Azul", ado: "Estación de autobuses ADO" },
  },
  fr: {
    cancel: "Si tu annules un jour avant l'arrivée, la première nuit est facturée. Si tu annules le jour même, tout le séjour est facturé.", freeDay: "Journée libre pour profiter de la lagune.",
    goodbye: "On se voit à la lagune ?", about: "Une auberge sociale avec son propre ponton sur la Lagune aux Sept Couleurs.", reception: "La réception est ouverte 24 h/24.",
    view: "Vue sur la lagune", tours: "Tours sur la lagune",
    mapAlt: "Plan dessiné : The Yak se trouve sur le boulevard du front de lagune, entre les rues 24 et 26, au bord de l'eau.", mapLabel: "Carte de Bacalar",
    places: { fort: "Fort de San Felipe", pirates: "Canal des Pirates", black: "Cenote Negro", blue: "Cenote Azul", ado: "Gare routière ADO" },
  },
  de: {
    cancel: "Bei Stornierung einen Tag vor der Anreise wird die erste Nacht berechnet. Bei Stornierung am Anreisetag wird der gesamte Aufenthalt berechnet.", freeDay: "Ein freier Tag für die Lagune.",
    goodbye: "Sehen wir uns an der Lagune?", about: "Ein Social Hostel mit eigenem Steg an der Lagune der sieben Farben.", reception: "Die Rezeption ist rund um die Uhr geöffnet.",
    view: "Lagunenblick", tours: "Touren auf der Lagune",
    mapAlt: "Gezeichnete Karte: The Yak liegt an der Uferpromenade zwischen den Straßen 24 und 26, direkt an der Lagune.", mapLabel: "Karte von Bacalar",
    places: { fort: "Festung San Felipe", pirates: "Piratenkanal", black: "Cenote Negro", blue: "Cenote Azul", ado: "ADO-Busbahnhof" },
  },
  nl: {
    cancel: "Annuleer je één dag voor aankomst, dan betaal je de eerste nacht. Annuleer je op de dag zelf, dan betaal je het hele verblijf.", freeDay: "Een vrije dag voor de lagune.",
    goodbye: "Zien we je bij de lagune?", about: "Een sociaal hostel met eigen steiger aan de Lagune van de Zeven Kleuren.", reception: "De receptie is 24 uur per dag open.",
    view: "Uitzicht op de lagune", tours: "Tours op de lagune",
    mapAlt: "Getekende kaart: The Yak ligt aan de boulevard langs het water, tussen straat 24 en 26, direct aan de lagune.", mapLabel: "Kaart van Bacalar",
    places: { fort: "Fort San Felipe", pirates: "Piratenkanaal", black: "Cenote Negro", blue: "Cenote Azul", ado: "ADO-busstation" },
  },
  pt: {
    cancel: "Se você cancelar um dia antes da chegada, a primeira noite é cobrada. Se cancelar no mesmo dia, a estadia inteira é cobrada.", freeDay: "Dia livre para a lagoa.",
    goodbye: "A gente se vê na lagoa?", about: "Um hostel social com píer próprio na Lagoa das Sete Cores.", reception: "A recepção funciona 24 horas.",
    view: "Vista para a lagoa", tours: "Passeios pela lagoa",
    mapAlt: "Mapa desenhado: o The Yak fica na avenida à beira da lagoa, entre as ruas 24 e 26.", mapLabel: "Mapa de Bacalar",
    places: { fort: "Forte de San Felipe", pirates: "Canal dos Piratas", black: "Cenote Negro", blue: "Cenote Azul", ado: "Rodoviária ADO" },
  },
  it: {
    cancel: "Se cancelli un giorno prima dell'arrivo, viene addebitata la prima notte. Se cancelli il giorno stesso, viene addebitato l'intero soggiorno.", freeDay: "Giornata libera per la laguna.",
    goodbye: "Ci vediamo alla laguna?", about: "Un ostello sociale con molo privato sulla Laguna dei Sette Colori.", reception: "La reception è aperta 24 ore su 24.",
    view: "Vista sulla laguna", tours: "Tour in laguna",
    mapAlt: "Mappa disegnata: The Yak si trova sul lungolaguna, tra le vie 24 e 26, proprio sull'acqua.", mapLabel: "Mappa di Bacalar",
    places: { fort: "Forte di San Felipe", pirates: "Canale dei Pirati", black: "Cenote Negro", blue: "Cenote Azul", ado: "Stazione degli autobus ADO" },
  },
};
