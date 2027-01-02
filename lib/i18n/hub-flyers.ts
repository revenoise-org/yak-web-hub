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
    music: {
      title: "Biblioteca de música", label: "Música", auto: "Automática", none: "Sin música", intro: "Solo música con licencia para uso comercial en redes. Las canciones de la biblioteca de Instagram no sirven: su permiso no cubre videos que se descargan. El Hub elige una según el ambiente, y puedes cambiarla en cada flyer.",
      add: "Agregar una canción", file: "Canción", choose: "Elegir archivo", rules: "MP3, M4A o WAV, de 10 segundos a 10 minutos y hasta 12 MB.", proof: "Comprobante de la licencia", proofRules: "PDF, PNG, JPG o WebP de hasta 8 MB.",
      name: "Nombre", mood: "Ambiente", moods: { calm: "Tranquila (mañana)", happy: "Alegre (día)", party: "Fiesta (noche)" }, source: "De dónde es la licencia", sourceHint: "Sitio y número de licencia", start: "Empieza en",
      promise: "Confirmo que la licencia permite usarla en publicaciones del negocio.", save: "Guardar canción", added: "Canción guardada.", listen: "Escuchar", stop: "Parar", cantPlay: "No se pudo abrir la canción.", seeProof: "Comprobante", remove: "Quitar", cancel: "Cancelar", sure: "Se borra la canción con su comprobante. Los videos ya descargados no cambian.",
      errors: { type: "Ese archivo no se puede usar. Sube un MP3, M4A o WAV.", size: "La canción pesa más de 12 MB.", length: "La canción debe durar entre 10 segundos y 10 minutos.", proof: "Falta el comprobante: un PDF o imagen de hasta 8 MB.", fields: "Revisa el nombre y de dónde es la licencia.", full: "Ya hay 30 canciones. Quita una para agregar otra.", failed: "No se pudo subir. Intenta otra vez." },
    },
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
    music: {
      title: "Music library", label: "Music", auto: "Automatic", none: "No music", intro: "Only music licensed for commercial use on social media. Songs from Instagram's library don't work: their license doesn't cover downloaded videos. The Hub picks one by mood, and you can change it on each flyer.",
      add: "Add a song", file: "Song", choose: "Choose file", rules: "MP3, M4A or WAV, 10 seconds to 10 minutes, up to 12 MB.", proof: "Proof of license", proofRules: "PDF, PNG, JPG or WebP up to 8 MB.",
      name: "Name", mood: "Mood", moods: { calm: "Calm (morning)", happy: "Happy (day)", party: "Party (night)" }, source: "Where the license is from", sourceHint: "Site and license number", start: "Starts at",
      promise: "I confirm the license allows using it in the business's posts.", save: "Save song", added: "Song saved.", listen: "Listen", stop: "Stop", cantPlay: "The song couldn't be opened.", seeProof: "Proof", remove: "Remove", cancel: "Cancel", sure: "The song and its proof are deleted. Videos already downloaded don't change.",
      errors: { type: "That file can't be used. Upload an MP3, M4A or WAV.", size: "The song is over 12 MB.", length: "The song must last between 10 seconds and 10 minutes.", proof: "The proof is missing: a PDF or image up to 8 MB.", fields: "Check the name and where the license is from.", full: "There are already 30 songs. Remove one to add another.", failed: "It couldn't be uploaded. Try again." },
    },
  },
};
export const hubFlyerStrings = { es, en };
