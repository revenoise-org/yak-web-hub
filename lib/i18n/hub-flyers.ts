const es = {
  flyers: {
    intro: "Videos verticales para historias, hechos con lo que está en la agenda. Lo cancelado no sale.",
    week: "La semana", days: "Por día", activities: "Por actividad", empty: "Esta semana aún no tiene nada en la agenda.",
    download: "Descargar", downloadAll: "Descargar todos", allNote: "Cada uno tarda unos segundos. Deja esta pantalla abierta; si el navegador pregunta, permite varias descargas.", making: "Preparando", of: "de", cancel: "Detener", ready: "Listo. Revisa tus descargas.",
    failed: "No pudimos preparar los flyers. Recarga la pantalla e intenta otra vez.", stale: "Hay una versión nueva del Hub. Recarga la pantalla e intenta otra vez.", noMusic: "Este navegador no puede ponerle música al video. Usa Chrome en una computadora o elige “Sin música”.", badSong: "No pudimos abrir la canción “{name}”. Escúchala en la biblioteca o elige otra.", noVideo: "Este navegador no puede crear el video. Usa Chrome o Safari actualizado en una computadora.",
    preview: "Ver", play: "Reproducir", pause: "Pausar", photo: "Foto del flyer", photoTurns: "Ahora: carrusel con las fotos de sus actividades. Elige una si quieres una fija.", photoFixed: "Ahora: una foto fija. Quítala para volver al carrusel.",
    settings: "Ajustes de los flyers", unsaved: "Sin guardar", save: "Guardar", undo: "Deshacer", language: "Idioma del flyer", prices: "Mostrar precios",
    fields: { link: "Enlace", linkText: "Cómo se lee el enlace", note: "Nota", call: "Invitación" },
    hints: { link: "A dónde lleva el QR.", linkText: "Opcional. Más corto, más fácil de recordar.", note: "Por ejemplo, la dirección. Sale en el pie, hasta en dos renglones.", call: "El botón del pie." },
    qr: { auto: "Crearlo con mi enlace", own: "Subir el mío", off: "Sin QR" }, qrNeedsLink: "Escribe un enlace para crear el QR.", uploadQr: "Subir QR",
    qrRules: "PNG, JPG, WebP o SVG. Cuadrado, de 500 × 500 px o más, y hasta 2 MB. Pruébalo con tu celular antes de publicar.",
    qrErrors: { type: "Ese archivo no se puede usar. Sube un PNG, JPG, WebP o SVG.", size: "El archivo pesa más de 2 MB.", small: "La imagen es muy chica. Sube una de 500 × 500 px o más.", square: "La imagen debe ser cuadrada. Recórtala y vuelve a subirla." },
    badSettings: "No se guardó. Revisa que el enlace empiece con https:// y que los textos no sean muy largos.",
    drive: {
      title: "Google Drive", upload: "Subir a Drive", uploadAll: "Subir elegidos a Drive", sending: "Subiendo", open: "Abrir la carpeta", checking: "Revisando Drive…", retry: "Revisar otra vez",
      saved: "En Drive", old: "Por actualizar", none: "Sin subir", upToDate: "Lo que elegiste ya está en Drive y al día.", noneChosen: "No hay flyers elegidos.", choose: "Qué subir y con qué nombre", chooseNote: "Marca los que quieras en Drive. Si guardas, queda igual para las siguientes semanas.", nameNote: "Deja el nombre vacío para usar el normal. Escribe {fecha} donde quieras la fecha.", name: "Nombre del video", all: "Todos", nothing: "Ninguno", pending: "por subir o actualizar", done: "Listo. Ya están en Drive.", extra: "En la carpeta hay videos que ya no corresponden a la agenda. Bórralos en Drive si no los necesitas:", goKeys: "Ir a Llaves",
      connect: "Conectar Google", change: "Cambiar carpeta", disconnect: "Desconectar", sure: "¿Desconectar Google Drive?", sureText: "Los videos que ya están en la carpeta se quedan ahí.", folder: "Carpeta", where: "Dónde guardar los videos", byWeek: "En una subcarpeta por semana", direct: "Directo en la carpeta", moveNote: "Si cambias esta opción, los que ya subiste se mueven cuando los vuelvas a subir.", noDate: "Hay nombres sin fecha: cada semana quedará otro video con el mismo nombre. Agrega {fecha} para distinguirlos.", scope: "El Hub solo entra a la carpeta que elijas, no al resto de tu Drive.",
      problems: { unset: "Para subir los flyers, falta poner los datos de Google en Settings → Llaves.", connect: "Entra con Google y elige la carpeta donde se guardarán los flyers.", pick: "No elegiste una carpeta. Conecta otra vez y selecciona la carpeta, no un archivo.", closed: "El Hub ya no ve la carpeta. Puede que se haya borrado o que se quitara el permiso. Conecta otra vez.", read: "En esa carpeta no se puede guardar. Elige una donde puedas editar.", access: "Google no aceptó la conexión. Conecta otra vez; si sigue, revisa los datos en Settings → Llaves.", down: "Google Drive no respondió. Intenta otra vez en unos minutos.", cancelled: "No se terminó de conectar. Intenta otra vez." },
    },
    music: {
      title: "Biblioteca de música", label: "Música", auto: "Automática", none: "Sin música", intro: "Usa música que permita uso comercial en redes. El Hub elige una según el ambiente, y puedes cambiarla en cada flyer.",
      add: "Agregar canciones", file: "Canción", choose: "Elegir archivos", rules: "Puedes elegir varias a la vez. MP3, M4A o WAV, de 10 segundos a 10 minutos y hasta 12 MB cada una.",
      name: "Nombre", mood: "Ambiente", moods: { calm: "Tranquila (mañana)", happy: "Alegre (día)", party: "Fiesta (noche)" }, start: "Empieza en",
      save: "Guardar canción", saveMany: "Guardar canciones", added: "Canción guardada.", addedMany: "Canciones guardadas", moodAll: "Ambiente para todas", pickMood: "Elegir", reading: "Leyendo", listen: "Escuchar", stop: "Parar", cantPlay: "No se pudo abrir la canción.", remove: "Quitar", cancel: "Cancelar", sure: "Se borra la canción. Los videos ya descargados no cambian.",
      errors: { type: "Ese archivo no se puede usar. Sube un MP3, M4A o WAV.", size: "La canción pesa más de 12 MB.", length: "La canción debe durar entre 10 segundos y 10 minutos.", fields: "Revisa el nombre.", full: "Ya hay 30 canciones. Quita una para agregar otra.", failed: "No se pudo subir. Intenta otra vez." },
    },
  },
};
export type FlyerStrings = typeof es;
const en: FlyerStrings = {
  flyers: {
    intro: "Vertical videos for stories, made from what's on the agenda. Cancelled items are left out.",
    week: "The week", days: "By day", activities: "By activity", empty: "Nothing on the agenda for this week yet.",
    download: "Download", downloadAll: "Download all", allNote: "Each one takes a few seconds. Keep this screen open; if the browser asks, allow multiple downloads.", making: "Preparing", of: "of", cancel: "Stop", ready: "Done. Check your downloads.",
    failed: "We couldn't prepare the flyers. Reload the screen and try again.", stale: "There is a new version of the Hub. Reload the screen and try again.", noMusic: "This browser can't add music to the video. Use Chrome on a computer or choose “No music”.", badSong: "We couldn't open the song “{name}”. Play it in the library or choose another.", noVideo: "This browser can't create the video. Use an up-to-date Chrome or Safari on a computer.",
    preview: "View", play: "Play", pause: "Pause", photo: "Flyer photo", photoTurns: "Now: a carousel of its activities' photos. Pick one for a fixed photo.", photoFixed: "Now: one fixed photo. Remove it to go back to the carousel.",
    settings: "Flyer settings", unsaved: "Not saved", save: "Save", undo: "Undo", language: "Flyer language", prices: "Show prices",
    fields: { link: "Link", linkText: "How the link reads", note: "Note", call: "Invitation" },
    hints: { link: "Where the QR goes.", linkText: "Optional. Shorter is easier to remember.", note: "For example, the address. Shown in the footer, up to two lines.", call: "The button in the footer." },
    qr: { auto: "Create it from my link", own: "Upload my own", off: "No QR" }, qrNeedsLink: "Type a link to create the QR.", uploadQr: "Upload QR",
    qrRules: "PNG, JPG, WebP or SVG. Square, 500 × 500 px or larger, up to 2 MB. Test it with your phone before posting.",
    qrErrors: { type: "That file can't be used. Upload a PNG, JPG, WebP or SVG.", size: "The file is over 2 MB.", small: "The image is too small. Upload one of 500 × 500 px or more.", square: "The image must be square. Crop it and upload it again." },
    badSettings: "Not saved. Check that the link starts with https:// and that the text isn't too long.",
    drive: {
      title: "Google Drive", upload: "Upload to Drive", uploadAll: "Upload selected to Drive", sending: "Uploading", open: "Open the folder", checking: "Checking Drive…", retry: "Check again",
      saved: "In Drive", old: "Needs update", none: "Not uploaded", upToDate: "Everything you selected is in Drive and up to date.", noneChosen: "No flyers selected.", choose: "What to upload and its name", chooseNote: "Check the ones you want in Drive. If you save, it stays the same for the coming weeks.", nameNote: "Leave the name empty to use the usual one. Type {date} where you want the date.", name: "Video name", all: "All", nothing: "None", pending: "to upload or update", done: "Done. They're in Drive.", extra: "The folder has videos that no longer match the agenda. Delete them in Drive if you don't need them:", goKeys: "Go to Keys",
      connect: "Connect Google", change: "Change folder", disconnect: "Disconnect", sure: "Disconnect Google Drive?", sureText: "Videos already in the folder stay there.", folder: "Folder", where: "Where to save the videos", byWeek: "In a subfolder per week", direct: "Directly in the folder", moveNote: "If you change this, videos already uploaded move when you upload them again.", noDate: "Some names have no date: each week will leave another video with the same name. Add {date} to tell them apart.", scope: "The Hub only gets into the folder you pick, not the rest of your Drive.",
      problems: { unset: "To upload flyers, add the Google values in Settings → Keys.", connect: "Sign in with Google and pick the folder where flyers will be saved.", pick: "You didn't pick a folder. Connect again and select the folder, not a file.", closed: "The Hub can't see the folder anymore. It may have been deleted, or access was removed. Connect again.", read: "You can't save in that folder. Pick one you can edit.", access: "Google didn't accept the connection. Connect again; if it keeps failing, check the values in Settings → Keys.", down: "Google Drive didn't respond. Try again in a few minutes.", cancelled: "The connection wasn't finished. Try again." },
    },
    music: {
      title: "Music library", label: "Music", auto: "Automatic", none: "No music", intro: "Use music that allows commercial use on social media. The Hub picks one by mood, and you can change it on each flyer.",
      add: "Add songs", file: "Song", choose: "Choose files", rules: "You can pick several at once. MP3, M4A or WAV, 10 seconds to 10 minutes, up to 12 MB each.",
      name: "Name", mood: "Mood", moods: { calm: "Calm (morning)", happy: "Happy (day)", party: "Party (night)" }, start: "Starts at",
      save: "Save song", saveMany: "Save songs", added: "Song saved.", addedMany: "Songs saved", moodAll: "Mood for all", pickMood: "Choose", reading: "Reading", listen: "Listen", stop: "Stop", cantPlay: "The song couldn't be opened.", remove: "Remove", cancel: "Cancel", sure: "The song is deleted. Videos already downloaded don't change.",
      errors: { type: "That file can't be used. Upload an MP3, M4A or WAV.", size: "The song is over 12 MB.", length: "The song must last between 10 seconds and 10 minutes.", fields: "Check the name.", full: "There are already 30 songs. Remove one to add another.", failed: "It couldn't be uploaded. Try again." },
    },
  },
};
export const hubFlyerStrings = { es, en };
