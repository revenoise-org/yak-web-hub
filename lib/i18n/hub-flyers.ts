const es = {
  flyers: {
    intro: "Videos verticales para historias, hechos con lo que está en la agenda. Lo cancelado no sale.",
    week: "La semana", days: "Por día", activities: "Por actividad", empty: "Esta semana aún no tiene nada en la agenda.",
    download: "Descargar", downloadAll: "Descargar todos", allNote: "Cada uno tarda unos segundos. Deja esta pantalla abierta; si el navegador pregunta, permite varias descargas.", making: "Preparando", of: "de", cancel: "Detener", ready: "Listo. Revisa tus descargas.",
    failed: "No pudimos preparar los flyers. Recarga la pantalla e intenta otra vez.", noVideo: "Este navegador no puede crear el video. Usa Chrome o Safari actualizado en una computadora.",
    preview: "Ver", play: "Reproducir", pause: "Pausar", photo: "Foto del flyer",
    settings: "Ajustes de los flyers", unsaved: "Sin guardar", save: "Guardar", undo: "Deshacer", language: "Idioma del flyer", prices: "Mostrar precios",
    fields: { link: "Enlace", linkText: "Cómo se lee el enlace", note: "Nota", call: "Invitación" },
    hints: { link: "A dónde lleva el QR.", linkText: "Opcional. Más corto, más fácil de recordar.", note: "Por ejemplo, la dirección. Sale en el pie, hasta en dos renglones.", call: "El botón del pie." },
    qr: { auto: "Crearlo con mi enlace", own: "Subir el mío", off: "Sin QR" }, qrNeedsLink: "Escribe un enlace para crear el QR.", uploadQr: "Subir QR",
    qrRules: "PNG, JPG, WebP o SVG. Cuadrado, de 500 × 500 px o más, y hasta 2 MB. Pruébalo con tu celular antes de publicar.",
    qrErrors: { type: "Ese archivo no se puede usar. Sube un PNG, JPG, WebP o SVG.", size: "El archivo pesa más de 2 MB.", small: "La imagen es muy chica. Sube una de 500 × 500 px o más.", square: "La imagen debe ser cuadrada. Recórtala y vuelve a subirla." },
    badSettings: "No se guardó. Revisa que el enlace empiece con https:// y que los textos no sean muy largos.",
  },
};
export type FlyerStrings = typeof es;
const en: FlyerStrings = {
  flyers: {
    intro: "Vertical videos for stories, made from what's on the agenda. Cancelled items are left out.",
    week: "The week", days: "By day", activities: "By activity", empty: "Nothing on the agenda for this week yet.",
    download: "Download", downloadAll: "Download all", allNote: "Each one takes a few seconds. Keep this screen open; if the browser asks, allow multiple downloads.", making: "Preparing", of: "of", cancel: "Stop", ready: "Done. Check your downloads.",
    failed: "We couldn't prepare the flyers. Reload the screen and try again.", noVideo: "This browser can't create the video. Use an up-to-date Chrome or Safari on a computer.",
    preview: "View", play: "Play", pause: "Pause", photo: "Flyer photo",
    settings: "Flyer settings", unsaved: "Not saved", save: "Save", undo: "Undo", language: "Flyer language", prices: "Show prices",
    fields: { link: "Link", linkText: "How the link reads", note: "Note", call: "Invitation" },
    hints: { link: "Where the QR goes.", linkText: "Optional. Shorter is easier to remember.", note: "For example, the address. Shown in the footer, up to two lines.", call: "The button in the footer." },
    qr: { auto: "Create it from my link", own: "Upload my own", off: "No QR" }, qrNeedsLink: "Type a link to create the QR.", uploadQr: "Upload QR",
    qrRules: "PNG, JPG, WebP or SVG. Square, 500 × 500 px or larger, up to 2 MB. Test it with your phone before posting.",
    qrErrors: { type: "That file can't be used. Upload a PNG, JPG, WebP or SVG.", size: "The file is over 2 MB.", small: "The image is too small. Upload one of 500 × 500 px or more.", square: "The image must be square. Crop it and upload it again." },
    badSettings: "Not saved. Check that the link starts with https:// and that the text isn't too long.",
  },
};
export const hubFlyerStrings = { es, en };
