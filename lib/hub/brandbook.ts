import type { HubLang } from "@/lib/data/types";

/**
 * Brandbook oficial. Este archivo es la fuente: lo muestran Branding del Hub y la página pública `/brandbook`.
 * Cada texto va como [español, inglés]. Los archivos (logos, sub-marcas, tipografías) viven en Drive.
 */
export type Text = readonly [es: string, en: string];
/** Ejemplos dibujados: components/brand/demos.tsx. */
export const BRAND_DEMOS = ["minSize", "clearSymbol", "clearLogo", "badStretch", "badRotate", "badColor", "badShadow", "badBackground", "badType", "wheel", "pairNightWhite", "pairNightLagoon", "pairNightSand", "pairNightSunset", "pairWhiteNight", "pairLagoonNight", "pairWhiteLagoon", "pairLagoonWhite", "pairSunsetWhite", "pairWhiteSunset", "typeHeading", "typeSubheading", "typeBody", "typeButton", "typeLabel", "typeTogether", "headingYes", "headingNo", "bodyYes", "bodyNo", "photoCandid", "photoInside", "photoEveryone", "photoDay", "photoNight", "photoPlace", "photoDetail", "textClear", "textBlock", "textLabel", "textGlass", "textVeil", "textBad", "flyerNo", "flyerYes", "editYes", "editNo", "frame", "radius22", "radius14", "radiusPill", "radiusCircle", "shadowYes", "shadowNo", "cutYes", "cutNo", "devicePhone", "deviceTablet", "deviceDesktop", "glassLight", "glassDark", "buttonMain", "buttonHover", "buttonFocus", "buttonSecondary", "buttonOff", "zonePost", "zoneStory", "zoneReel", "bleed", "appPost", "appStory", "appWeb", "appBand", "appTote"] as const;
export type BrandDemo = (typeof BRAND_DEMOS)[number];
export interface BrandCard { title: Text; note?: Text; items?: readonly Text[]; /** Así sí o así no. */ tone?: "yes" | "no"; demo?: BrandDemo }
export interface BrandSection { title: Text; note?: Text; cards: readonly BrandCard[] }
export const BRAND_TABS = ["story", "hospitality", "logo", "areas", "color", "type", "photo", "borders", "digital", "social", "print", "apps", "checklist"] as const;
export type BrandTab = (typeof BRAND_TABS)[number];
/** Lo que ven los externos. Hospitalidad es interna y no sale del Hub. */
export const PUBLIC_BRAND_TABS = BRAND_TABS.filter((x) => x !== "hospitality");
export const say = (text: Text, lang: HubLang) => text[lang === "es" ? 0 : 1];

const c = (title: Text, items?: readonly Text[], extra: Partial<BrandCard> = {}): BrandCard => ({ title, items, ...extra });
const yes = { tone: "yes" } as const, no = { tone: "no" } as const;

export const brandColors = [
  { id: "espuma", hex: "#ffffff", share: 45, cmyk: "0 · 0 · 0 · 0", use: ["Fondo base, aire y limpieza", "Base background, air and cleanliness"] },
  { id: "laguna", hex: "#74b4b6", share: 25, cmyk: "56 · 11 · 29 · 4", use: ["Principal: el agua de Bacalar. Encima, el texto va en Noche", "Main color: Bacalar's water. Text on it goes in Night"], paper: ["Fondos y bloques", "Backgrounds and blocks"] },
  { id: "noche", hex: "#3d2c5e", share: 17, cmyk: "77 · 84 · 4 · 47", use: ["Textos, logo, botones y fondos oscuros", "Text, logo, buttons and dark backgrounds"] },
  { id: "agua", hex: "#eef6f7", share: 8, cmyk: "7 · 3 · 4 · 0", use: ["Fondo claro, separa secciones", "Light background, separates sections"], paper: ["Fondo claro. En papel barato puede no notarse", "Light background. On cheap paper it may not show"] },
  { id: "arena", hex: "#feddaa", share: 3, cmyk: "4 · 15 · 38 · 0", use: ["Acento cálido y suave", "Warm, soft accent"] },
  { id: "atardecer", hex: "#f07d5e", share: 2, cmyk: "1 · 61 · 61 · 2", use: ["Solo detalles: fechas y avisos", "Details only: dates and notices"] },
] as const satisfies readonly { id: string; hex: string; share: number; cmyk: string; use: Text; /** Si en papel cambia. */ paper?: Text }[];

/** Archivos de `public/brand`, con el mismo nombre en SVG y PNG. `print`: también hay PDF en CMYK (`_cmyk.pdf`). */
export const brandLogos = [
  { file: "yak_isotipo_noche", name: ["Isotipo Noche", "Night symbol"], on: "bg-laguna", print: true, use: ["Uso principal, sobre Laguna o blanco", "Main use, on Lagoon or white"] },
  { file: "yak_isotipo_blanco", name: ["Isotipo blanco", "White symbol"], on: "bg-noche", print: true, use: ["Sobre Noche o sobre foto", "On Night or on photos"] },
  { file: "yak_isotipo_laguna", name: ["Isotipo Laguna", "Lagoon symbol"], on: "bg-noche", print: true, use: ["Sobre Noche", "On Night"] },
  { file: "yak_logo-completo_noche", name: ["Logo completo Noche", "Full Night logo"], on: "bg-agua", print: true, use: ["Cuando hace falta decir el nombre", "When the name needs to be read"] },
  { file: "yak_logo-completo_blanco", name: ["Logo completo blanco", "Full white logo"], on: "bg-noche", print: true, use: ["Cuando hace falta decir el nombre", "When the name needs to be read"] },
  { file: "yak_icono_noche", name: ["Ícono Noche", "Night icon"], on: "bg-agua", print: false, use: ["Foto de perfil e ícono de app", "Profile photo and app icon"] },
  { file: "yak_icono_noche-laguna", name: ["Ícono Noche y Laguna", "Night and Lagoon icon"], on: "bg-agua", print: false, use: ["Foto de perfil e ícono de app", "Profile photo and app icon"] },
  { file: "yak_icono_laguna", name: ["Ícono Laguna", "Lagoon icon"], on: "bg-agua", print: false, use: ["Foto de perfil e ícono de app", "Profile photo and app icon"] },
  { file: "yak_icono_blanco", name: ["Ícono blanco", "White icon"], on: "bg-agua", print: false, use: ["Foto de perfil e ícono de app", "Profile photo and app icon"] },
  { file: "yak_isotipo_negro", name: ["Isotipo negro", "Black symbol"], on: "bg-espuma", print: true, use: ["Solo tickets y sellos, si la máquina no permite otro color", "Only receipts and stamps, if the machine allows no other color"] },
  { file: "yak_logo-completo_negro", name: ["Logo completo negro", "Full black logo"], on: "bg-espuma", print: true, use: ["Solo tickets y sellos, si la máquina no permite otro color", "Only receipts and stamps, if the machine allows no other color"] },
] as const satisfies readonly { file: string; name: Text; on: string; print: boolean; use: Text }[];

/** Áreas de la casa. Sus archivos: `yak_submarca_<id>_…` en Drive y en `public/brand/submarcas`. */
export const subBrands = [
  { id: "rooms", use: ["Habitaciones", "Rooms"] }, { id: "bar", use: ["Mojitos y juegos", "Mojitos and games"] }, { id: "dock", use: ["Muelle y laguna", "Dock and lagoon"] }, { id: "kitchen", use: ["Restaurante", "Restaurant"] },
  { id: "nights", use: ["Wednesday Night", "Wednesday Night"] }, { id: "days", use: ["Actividades diarias", "Daily activities"] }, { id: "sunset", use: ["Sunset Sessions", "Sunset Sessions"] }, { id: "tours", use: ["Tours y paseos", "Tours and outings"] },
] as const satisfies readonly { id: string; use: Text }[];

export const brandIntro: Record<BrandTab, { title: Text; text: Text }> = {
  story: { title: ["Aquí no se venden camas. Se viven historias.", "We don't sell beds here. We live stories."], text: ["Un hostal social a la orilla de la Laguna de Bacalar. Llegas solo y te vas en comunidad.", "A social hostel on the shore of the Bacalar lagoon. You arrive alone and leave as part of a community."] },
  hospitality: { title: ["Que se sientan esperados", "Make them feel expected"], text: ["Dar una cama es servicio. Hacer que alguien se sienta esperado es hospitalidad. Nos inspira Will Guidara y su libro “Unreasonable Hospitality”, llevado a un hostal donde casi todos somos voluntarios.", "Giving someone a bed is service. Making them feel expected is hospitality. We're inspired by Will Guidara and his book “Unreasonable Hospitality”, brought to a hostel where almost all of us are volunteers."] },
  logo: { title: ["El isotipo va primero", "The symbol comes first"], text: ["Los cuernos del yak, pintados con pincel. Si hay duda, usa el isotipo.", "The yak's horns, painted with a brush. When in doubt, use the symbol."] },
  areas: { title: ["Una casa, muchas experiencias", "One house, many experiences"], text: ["Cada área lleva su nombre, su ícono y su color. Siempre la misma familia.", "Each area has its own name, icon and color. Always the same family."] },
  color: { title: ["La laguna de día y de noche", "The lagoon by day and by night"], text: ["Laguna es el color principal. Noche va en textos, botones y fondos oscuros. No usamos negro. Arena y Atardecer aparecen poco, solo para dar un toque.", "Lagoon is the main color. Night goes on text, buttons and dark backgrounds. We don't use black. Sand and Sunset appear rarely, just as a touch."] },
  type: { title: ["Simple y elegante", "Simple and elegant"], text: ["Dos fuentes limpias. El toque a mano ya lo pone el logo.", "Two clean typefaces. The logo already brings the handmade touch."] },
  photo: { title: ["La gente es el logo", "People are the logo"], text: ["Personas reales, momentos reales. El lugar es el escenario.", "Real people, real moments. The place is the stage."] },
  borders: { title: ["Suave, redondo y con aire", "Soft, round and airy"], text: ["Esquinas redondeadas y una sombra ligera debajo.", "Rounded corners and a light shadow underneath."] },
  digital: { title: ["Primero el celular", "Mobile first"], text: ["Todo lo digital se diseña primero en celular y después crece.", "Everything digital is designed for mobile first, then grows."] },
  social: { title: ["Una idea por pieza", "One idea per piece"], text: ["Si hay que explicar mucho, son dos publicaciones.", "If it needs a lot of explaining, it's two posts."] },
  print: { title: ["Que salga igual que en pantalla", "Make it match the screen"], text: ["La pantalla brilla y el papel no. Todo archivo para imprenta se prepara aparte.", "Screens glow and paper doesn't. Every print file is prepared separately."] },
  apps: { title: ["Así se ve en la vida real", "How it looks in real life"], text: ["La marca completa, en piezas de todos los días.", "The full brand, on everyday pieces."] },
  checklist: { title: ["Antes de publicar o imprimir", "Before publishing or printing"], text: ["Si una respuesta es no, la pieza regresa a diseño.", "If any answer is no, the piece goes back to design."] },
};

export const brandbook: Record<BrandTab, readonly BrandSection[]> = {
  story: [
    { title: ["Lo que somos", "Who we are"], cards: [
      c(["Misión", "Mission"], undefined, { note: ["Crear experiencias sociales auténticas donde viajeros de todo el mundo conecten y vivan Bacalar como parte de una comunidad.", "Create authentic social experiences where travelers from around the world connect and live Bacalar as part of a community."] }),
      c(["Visión", "Vision"], undefined, { note: ["Ser el referente de hospedaje social en Bacalar y llevar el concepto a otros destinos.", "Be the reference for social lodging in Bacalar and take the concept to other destinations."] }),
      c(["Para quién", "Who it's for"], [["Quien viaja solo, de 25 a 35 años", "Solo travelers aged 25 to 35"], ["Quién es: nómada digital o emprendedor, de Norteamérica y Europa", "Who they are: digital nomads or entrepreneurs from North America and Europe"], ["Qué busca: naturaleza, destinos poco masivos y gente con su vibra", "What they want: nature, quieter destinations and people on their wavelength"], ["Qué le duele: hostales de pura fiesta o puro silencio, y wifi que falla", "What hurts: hostels that are all party or all silence, and wifi that fails"], ["Dónde está: Instagram, TikTok, Hostelworld y Booking", "Where they are: Instagram, TikTok, Hostelworld and Booking"]]),
      c(["Nuestra frase", "Our line"], undefined, { note: ["Where stories begin. Donde empiezan las historias.", "Where stories begin."] }),
    ] },
    { title: ["Valores", "Values"], cards: [
      c(["Comunidad", "Community"], undefined, { note: ["Nadie se queda afuera.", "Nobody is left out."] }), c(["Conexión real", "Real connection"], undefined, { note: ["Llegas solo, te vas con amigos.", "Arrive alone, leave with friends."] }), c(["Igualdad", "Equality"], undefined, { note: ["Staff y huéspedes, al mismo nivel.", "Staff and guests on the same level."] }),
      c(["Seguridad y respeto", "Safety and respect"], undefined, { note: ["Un ambiente sano y libre de excesos.", "A healthy environment, free of excess."] }), c(["Autenticidad", "Authenticity"], undefined, { note: ["Nada de lujo ni pose.", "No luxury, no posing."] }), c(["Sostenibilidad", "Sustainability"], undefined, { note: ["Cuidamos la laguna en cada actividad.", "We look after the lagoon in every activity."] }),
    ] },
    { title: ["El huésped es el héroe", "The guest is the hero"], note: ["The Yak es el guía. Cada pieza cuenta la historia del viajero, no la del hostal. Seguimos los siete pasos de StoryBrand, el método de Donald Miller.", "The Yak is the guide. Every piece tells the traveler's story, not the hostel's. We follow the seven steps of StoryBrand, Donald Miller's method."], cards: [
      c(["1. El héroe", "1. The hero"], undefined, { note: ["Viaja solo y quiere conocer Bacalar con gente de su vibra.", "Travels alone and wants to discover Bacalar with like-minded people."] }),
      c(["2. Su problema", "2. The problem"], [["Por fuera: los hostales son pura fiesta o puro silencio", "On the outside: hostels are all party or all silence"], ["Por dentro: le preocupa llegar y no conectar con nadie", "On the inside: they worry about arriving and not connecting with anyone"], ["De fondo: viajar solo no debería sentirse solitario", "Deep down: traveling alone shouldn't feel lonely"]]),
      c(["3. El guía", "3. The guide"], undefined, { note: ["The Yak lo entiende y lo recibe como un amigo, con historias y reseñas reales.", "The Yak understands and welcomes them like a friend, with real stories and reviews."] }),
      c(["4. El plan", "4. The plan"], undefined, { note: ["Reserva tu cama, llega y conoce a todos, súmate al plan del día.", "Book your bed, arrive and meet everyone, join the plan of the day."] }),
      c(["5. La invitación", "5. The invitation"], undefined, { note: ["Directa: “Book your bed”. Suave: “See events”.", "Direct: “Book your bed”. Soft: “See events”."] }),
      c(["6. Lo que evita", "6. What they avoid"], undefined, { note: ["Pasar el viaje viendo el celular e irse sin conocer a nadie.", "Spending the trip on their phone and leaving without meeting anyone."] }),
      c(["7. El final feliz", "7. The happy ending"], undefined, { note: ["Llega solo y se va con amigos, historias y ganas de volver.", "Arrives alone and leaves with friends, stories and the urge to return."] }),
    ] },
    { title: ["Cómo habla The Yak", "How The Yak speaks"], note: ["Como un amigo que te recibe en un lugar nuevo. En inglés, informal con respeto.", "Like a friend welcoming you to a new place. In English, informal with respect."], cards: [
      c(["Así sí", "Do"], [["Lenguaje cotidiano, de igual a igual", "Everyday language, between equals"], ["Invitar: “join us”, “bring a friend”", "Invite: “join us”, “bring a friend”"], ["Historias reales de huéspedes y staff", "Real stories from guests and staff"], ["Humor ligero e inteligente", "Light, smart humor"]], yes),
      c(["Así no", "Don't"], [["Sonar corporativo o distante", "Sound corporate or distant"], ["Vender exceso de fiesta o descontrol", "Sell partying to excess"], ["Lenguaje ofensivo o excluyente", "Offensive or excluding language"], ["Sonar barato, cursi o forzado", "Sound cheap, corny or forced"]], no),
      c(["El nombre", "The name"], [["The Yak Lake House: la primera vez que aparece, y en documentos, web y prensa", "The Yak Lake House: the first time it appears, and in documents, web and press"], ["The Yak: después de la primera mención, en redes y mensajes", "The Yak: after the first mention, in social media and messages"], ["Nunca “Yak” sin el The, “El Yak”, “Yak Hostel” ni traducido", "Never “Yak” without The, “El Yak”, “Yak Hostel” or translated"], ["El nombre completo también va en pulseras y reservaciones", "The full name also goes on wristbands and reservations"], ["Tampoco “Yak Lake House” sin el The, ni “Yak Bacalar”", "Nor “Yak Lake House” without The, nor “Yak Bacalar”"]]),
    ] },
    { title: ["La historia en la práctica", "The story in practice"], cards: [
      c(["The Yak en una frase", "The Yak in one sentence"], undefined, { note: ["Traveling solo can feel lonely. The Yak Lake House is a social hostel on the Bacalar lagoon with something to join every day, so you come as a stranger and leave with friends.", "Traveling solo can feel lonely. The Yak Lake House is a social hostel on the Bacalar lagoon with something to join every day, so you come as a stranger and leave with friends."] }),
      c(["Sí, el huésped al centro", "Yes, the guest at the center"], undefined, { ...yes, note: ["“Come solo. Leave with friends.”", "“Come solo. Leave with friends.”"] }),
      c(["No, el hostal al centro", "No, the hostel at the center"], undefined, { ...no, note: ["“We are the best hostel in Bacalar.”", "“We are the best hostel in Bacalar.”"] }),
      c(["Así suena", "How it sounds"], undefined, { note: ["Come as a stranger, leave with friends.", "Come as a stranger, leave with friends."] }),
      c(["Para un evento", "For an event"], undefined, { note: ["Wednesday Night is on. We'll save you a seat.", "Wednesday Night is on. We'll save you a seat."] }),
      c(["Antes de publicar, revisa", "Check before publishing"], undefined, { note: ["¿Se entiende en segundos qué ofrecemos, cómo le mejora el viaje y qué tiene que hacer?", "Is it clear in seconds what we offer, how it improves their trip and what they need to do?"] }),
    ] },
  ],
  hospitality: [
    { title: ["Cómo recibimos", "How we host"], cards: [
      c(["Estar presente", "Be present"], [["Celular guardado cuando hablas con alguien", "Phone away when you talk to someone"], ["Aprende su nombre y úsalo", "Learn their name and use it"], ["Escucha para conocer, no solo para contestar", "Listen to know them, not just to answer"]]),
      c(["Un detalle para cada quien", "A detail for each person"], [["No hay un trato estándar: hay personas", "There's no standard treatment, there are people"], ["Vale más lo pensado que lo caro", "Thoughtful beats expensive"], ["Lo que emociona a uno, a otro le da igual", "What thrills one person means nothing to another"]]),
      c(["Todos somos anfitriones", "We are all hosts"], [["Bar, cocina, recepción o limpieza: todos recibimos", "Bar, kitchen, reception or cleaning: we all host"], ["Nadie dice “no me toca”", "Nobody says “not my job”"], ["Si ves a alguien solo, acércate", "If you see someone alone, go over"]]),
      c(["Iniciativa", "Initiative"], [["Si puedes mejorar un momento, hazlo", "If you can improve a moment, do it"], ["Si sale mal, se aprende y nadie regaña", "If it goes wrong, we learn and nobody scolds"], ["Mejor intentarlo que quedarse con la idea", "Better to try it than keep the idea to yourself"]]),
      c(["Cuidar lo básico", "Look after the basics"], [["Limpio, puntual y seguro, siempre", "Clean, on time and safe, always"], ["Sin eso, ningún detalle cuenta", "Without that, no detail counts"], ["Cuidar el gasto diario permite ser generosos cuando importa", "Watching daily costs lets us be generous when it matters"]]),
      c(["Primero entre nosotros", "Us first"], [["Nos tratamos como tratamos al huésped", "We treat each other like guests"], ["Las horas y los descansos se respetan", "Hours and breaks are respected"], ["Se pide ayuda sin pena y se agradece en voz alta", "We ask for help freely and say thanks out loud"]]),
    ] },
    { title: ["De la llegada a la despedida", "From arrival to goodbye"], cards: [
      c(["Los primeros 10 minutos", "The first 10 minutes"], [["Saludo por su nombre y un vaso de agua fría", "Greet by name, with a glass of cold water"], ["Recorrido corto: cama, baño, muelle, cocina", "Short tour: bed, bathroom, dock, kitchen"], ["Presentarle al menos a una persona", "Introduce them to at least one person"], ["Contarle el plan de hoy", "Tell them today's plan"]]),
      c(["Durante su estancia", "During the stay"], [["Preguntar “¿qué fue lo mejor de hoy?”", "Ask “what was the best part of today?”"], ["Invitar en persona, no solo por mensaje", "Invite in person, not just by message"], ["Notar a quien se queda aparte, sin presionarlo", "Notice who stays apart, without pressure"]]),
      c(["La despedida", "The goodbye"], [["Alguien siempre sale a despedirlo", "Someone always comes out to say goodbye"], ["Recordar un momento que vivió aquí", "Recall a moment they had here"], ["Ayudarle con su siguiente destino", "Help with their next destination"]]),
    ] },
    { title: ["Cómo nace un momento wow", "How a wow moment starts"], cards: [
      c(["1. Escucha", "1. Listen"], undefined, { note: ["Los mejores detalles salen de una plática normal.", "The best details come from ordinary conversation."] }), c(["2. Anota", "2. Write it down"], undefined, { note: ["Déjalo en el grupo del equipo para el siguiente turno.", "Leave it in the team chat for the next shift."] }),
      c(["3. Actúa", "3. Act"], undefined, { note: ["Hazlo hoy. Mañana quizá ya se fue.", "Do it today. Tomorrow they may be gone."] }), c(["4. Compártelo", "4. Share it"], undefined, { note: ["Cuéntalo al equipo para que otros se animen.", "Tell the team so others join in."] }),
      c(["“Vengo solo y no conozco a nadie”", "“I'm alone and don't know anyone”"], undefined, { note: ["Preséntale a dos personas por su nombre e invítalo a la actividad de hoy.", "Introduce two people by name and invite them to today's activity."] }),
      c(["“Hoy es mi cumpleaños”", "“It's my birthday”"], undefined, { note: ["Que todo el muelle le cante y dedícale la primera canción del karaoke.", "Get the whole dock to sing and dedicate the first karaoke song."] }),
      c(["“Mañana salgo muy temprano”", "“I leave very early tomorrow”"], undefined, { note: ["Déjale fruta para el camino y una nota escrita a mano.", "Leave fruit for the road and a handwritten note."] }),
      c(["“Nunca me he subido a un kayak”", "“I've never been in a kayak”"], undefined, { note: ["Acompáñalo en un paseo corto, con chaleco y cerca del muelle.", "Join them for a short ride, with a life jacket and close to the dock."] }),
      c(["“Extraño la comida de mi casa”", "“I miss food from home”"], undefined, { note: ["Cocinen juntos su platillo y compártanlo en la mesa.", "Cook their dish together and share it at the table."] }),
      c(["“Es mi última noche”", "“It's my last night”"], undefined, { note: ["Foto del grupo, firmada por todos, para que se la lleve.", "A group photo signed by everyone to take home."] }),
      c(["“No me siento bien”", "“I don't feel well”"], undefined, { note: ["Llévale agua, avisa al encargado y regresa a ver cómo sigue.", "Bring water, tell the manager and check back on them."] }),
    ] },
    { title: ["Hasta dónde puedes decidir", "What you can decide"], cards: [
      c(["Hazlo sin preguntar", "Just do it"], [["Todo detalle que no cueste ni afecte a otros", "Any detail that costs nothing and affects no one"], ["Presentar gente, escribir notas, ayudar con maletas", "Introduce people, write notes, help with bags"], ["Pedir una disculpa a tiempo", "Apologize in time"]], yes),
      c(["Avisa al encargado", "Tell the manager"], [["Detalles que cuestan o usan producto del bar o cocina", "Details that cost money or use bar or kitchen stock"], ["Cambios de cuarto, horarios o actividades", "Room, schedule or activity changes"], ["Cualquier queja que no puedas resolver", "Any complaint you can't solve"]]),
      c(["Nunca es un wow", "Never a wow"], [["Ofrecer alcohol de más o ligar con huéspedes", "Offer too much alcohol or flirt with guests"], ["Entrar a un cuarto o contar algo privado", "Enter a room or share something private"], ["Prometer lo que no podemos cumplir", "Promise what we can't deliver"], ["Arriesgar a alguien en la laguna", "Put anyone at risk in the lagoon"]], no),
      c(["Cuando algo sale mal", "When something goes wrong"], undefined, { note: ["Escucha sin interrumpir. Pide una disculpa. Resuelve o busca a quien pueda. Después regresa con un detalle.", "Listen without interrupting. Apologize. Solve it or find who can. Then come back with a kind gesture."] }),
    ] },
    { title: ["Iniciativas del equipo", "Team initiatives"], cards: [
      c(["Junta de 10 minutos", "10-minute huddle"], [["Antes de cada turno, de pie y sin celular", "Before each shift, standing and without phones"], ["Quién llega, quién se va y quién celebra algo", "Who's arriving, who's leaving and who's celebrating"], ["Un wow de ayer y una idea para hoy", "One wow from yesterday and one idea for today"]]),
      c(["Wow de la semana", "Wow of the week"], [["El equipo elige el mejor detalle", "The team picks the best gesture"], ["Se cuenta quién lo hizo y qué provocó", "We share who did it and what it sparked"], ["Se guarda en un álbum para los que llegan", "It's kept in an album for newcomers"]]),
      c(["Primer día del voluntario", "A volunteer's first day"], [["Se le recibe igual que a un huésped", "They're welcomed just like a guest"], ["Un compañero lo acompaña toda la jornada", "A teammate stays with them all day"], ["Antes de irse, crea su primer momento wow", "Before leaving, they create their first wow moment"]]),
    ] },
  ],
  logo: [
    { title: ["Cuándo usar cada logo", "When to use each logo"], cards: [
      c(["Isotipo, uso principal", "Symbol, main use"], [["Avatar, posts y stories", "Avatar, posts and stories"], ["Encabezado de la web e ícono del navegador", "Website header and browser icon"], ["Pulseras, merch y stickers", "Wristbands, merch and stickers"], ["Íconos y sub-marcas", "Icons and sub-brands"]]),
      c(["Logo completo, uso ocasional", "Full logo, occasional use"], [["Letrero de la entrada", "Entrance sign"], ["Documentos y papelería", "Documents and stationery"], ["Alianzas, junto a otras marcas", "Partnerships, next to other brands"], ["Piezas para quien aún no conoce The Yak", "Pieces for people who don't know The Yak yet"]]),
      c(["Espacio y tamaño", "Space and size"], [["Deja libre alrededor una cuarta parte de su altura", "Leave a quarter of its height clear all around"], ["Isotipo: mínimo 24 px", "Symbol: at least 24 px"], ["Logo completo: mínimo 120 px en pantalla y 30 mm impreso", "Full logo: at least 120 px on screen and 30 mm in print"], ["Más chico, siempre isotipo", "Any smaller, always the symbol"]], { demo: "minSize" }),
      c(["Espacio alrededor del isotipo", "Space around the symbol"], undefined, { note: ["La x es una cuarta parte de la altura del logo. Nada entra en ese espacio.", "The x is a quarter of the logo's height. Nothing goes in that space."], demo: "clearSymbol" }),
      c(["Espacio alrededor del logo completo", "Space around the full logo"], undefined, { note: ["La misma regla, medida con la altura del logo completo.", "The same rule, measured with the full logo's height."], demo: "clearLogo" }),
    ] },
    { title: ["Lo que no hacemos", "What we don't do"], cards: [
      c(["No estirar ni deformar", "Don't stretch or distort"], undefined, { ...no, demo: "badStretch" }),
      c(["No rotar ni voltear", "Don't rotate or flip"], undefined, { ...no, demo: "badRotate" }),
      c(["No usar colores fuera de la paleta", "Don't use colors outside the palette"], undefined, { ...no, demo: "badColor" }),
      c(["No poner sombras ni efectos al logo", "Don't add shadows or effects to the logo"], undefined, { ...no, demo: "badShadow" }),
      c(["No usar sobre fondos que impidan leerlo", "Don't use it on backgrounds that make it hard to read"], undefined, { ...no, demo: "badBackground" }),
      c(["No reescribir el nombre con otra tipografía", "Don't rewrite the name in another typeface"], undefined, { ...no, demo: "badType" }),
    ] },
  ],
  areas: [
    { title: ["Cómo se arman", "How they're built"], cards: [
      c(["El nombre", "The name"], [["“yak + algo”, siempre en minúsculas: yak bar", "“yak + something”, always lowercase: yak bar"], ["El isotipo va a la izquierda y el nombre en Outfit 700", "The symbol goes on the left and the name in Outfit 700"]]),
      c(["El ícono", "The icon"], [["Dibujo de línea, dentro de un círculo", "Line drawing inside a circle"], ["Un color de la paleta por área", "One palette color per area"]]),
      c(["Cuál usar", "Which one to use"], [["Con nombre: menús, letreros y flyers del área", "With name: the area's menus, signs and flyers"], ["Ícono: portadas de historias destacadas", "Icon: story highlight covers"], ["Solo línea: junto a un texto que ya dice el nombre", "Line only: next to text that already says the name"]]),
    ] },
  ],
  color: [
    { title: ["Cómo conviven", "How they work together"], cards: [
      c(["El círculo de color", "The color wheel"], undefined, { note: ["Laguna y Noche son fríos y conviven con calma. Arena y Atardecer vienen del lado cálido: aparecen poco y solo para dar un toque.", "Lagoon and Night are cool and sit calmly together. Sand and Sunset come from the warm side: they appear rarely, just as a touch."], demo: "wheel" }),
      c(["Sobre Laguna", "On Lagoon"], [["El texto va en Noche", "Text goes in Night"], ["El blanco se reserva para el logo o títulos muy grandes", "White is reserved for the logo or very large headings"]]),
    ] },
    { title: ["Combinaciones de color", "Color combinations"], note: ["El número es el contraste. Un texto normal necesita 4.5 a 1 o más.", "The number is the contrast. Normal text needs 4.5 to 1 or more."], cards: [
      c(["Noche sobre blanco", "Night on white"], undefined, { ...yes, demo: "pairNightWhite" }),
      c(["Noche sobre Laguna", "Night on Lagoon"], undefined, { ...yes, demo: "pairNightLagoon" }),
      c(["Noche sobre Arena", "Night on Sand"], undefined, { ...yes, demo: "pairNightSand" }),
      c(["Noche sobre Atardecer", "Night on Sunset"], undefined, { ...yes, demo: "pairNightSunset" }),
      c(["Blanco sobre Noche", "White on Night"], undefined, { ...yes, demo: "pairWhiteNight" }),
      c(["Laguna sobre Noche", "Lagoon on Night"], undefined, { ...yes, demo: "pairLagoonNight" }),
      c(["Blanco sobre Laguna", "White on Lagoon"], undefined, { ...no, demo: "pairWhiteLagoon" }),
      c(["Laguna sobre blanco", "Lagoon on white"], undefined, { ...no, demo: "pairLagoonWhite" }),
      c(["Atardecer sobre blanco", "Sunset on white"], undefined, { ...no, demo: "pairSunsetWhite" }),
      c(["Blanco sobre Atardecer", "White on Sunset"], undefined, { ...no, demo: "pairWhiteSunset" }),
    ] },
    { title: ["En imprenta", "In print"], note: ["Valores calculados para papel couché (perfil FOGRA39). Son el punto de partida: el color final se aprueba con una prueba impresa. Para merch o tirajes grandes, elige el Pantone más cercano con la guía física.", "Values calculated for coated paper (FOGRA39 profile). They're the starting point: the final color is approved with a printed proof. For merch or large runs, choose the closest Pantone with the physical guide."], cards: [] },
  ],
  type: [
    { title: ["Mayúsculas", "Capitals"], cards: [
      c(["Sí, todo en mayúsculas", "Yes, all caps"], [["Títulos cortos, de 8 palabras o menos", "Short headings, 8 words or fewer"], ["Nombres de eventos en flyers: MOJITO NIGHT", "Event names on flyers: MOJITO NIGHT"], ["Botones: BOOK YOUR BED", "Buttons: BOOK YOUR BED"], ["Con acentos siempre: AQUÍ, ASÍ, DÍA", "Always with accents in Spanish: AQUÍ, ASÍ, DÍA"]], yes),
      c(["No, mayúsculas y minúsculas", "No, sentence case"], [["Subtítulos, párrafos y pies de foto", "Subheadings, paragraphs and captions"], ["Menús, etiquetas, fechas y precios", "Menus, labels, dates and prices"], ["El nombre dentro de un texto: The Yak Lake House o The Yak", "The name inside a text: The Yak Lake House or The Yak"], ["Sub-marcas, siempre en minúsculas: yak bar", "Sub-brands, always lowercase: yak bar"]], no),
      c(["Acomodo", "Layout"], [["A la izquierda. Centrado solo con muy poco texto. Nunca justificado", "Left aligned. Centered only for very short text. Never justified"], ["Máximo 60 a 70 caracteres por línea", "60 to 70 characters per line at most"], ["Entre párrafos, un espacio igual al tamaño de la letra: con texto de 16 px, deja 16 px", "Between paragraphs, a space equal to the text size: with 16 px text, leave 16 px"]]),
      c(["Títulos en español", "Headings in Spanish"], undefined, { note: ["Los que no van en mayúsculas llevan solo la primera letra grande: “Noche de mojitos”, no “Noche De Mojitos”.", "Those not in all caps only capitalize the first letter: “Noche de mojitos”, not “Noche De Mojitos”."] }),
    ] },
    { title: ["Espaciado por tipo de texto", "Spacing by type of text"], cards: [
      c(["Título · Outfit 800", "Heading · Outfit 800"], [["MAYÚSCULAS", "ALL CAPS"], ["Entre letras: 0, normal", "Letter spacing: 0, normal"], ["Entre líneas: 1.1", "Line height: 1.1"]], { demo: "typeHeading" }),
      c(["Subtítulo · Outfit 700", "Subheading · Outfit 700"], [["Solo la inicial en mayúscula", "Only the first letter capitalized"], ["Entre letras: 0, normal", "Letter spacing: 0, normal"], ["Entre líneas: 1.25", "Line height: 1.25"]], { demo: "typeSubheading" }),
      c(["Texto · DM Sans 400", "Body · DM Sans 400"], [["Mayúsculas y minúsculas normales", "Normal sentence case"], ["Entre letras: 0, normal", "Letter spacing: 0, normal"], ["Entre líneas: 1.6", "Line height: 1.6"]], { demo: "typeBody" }),
      c(["Botón · Outfit 700", "Button · Outfit 700"], [["MAYÚSCULAS", "ALL CAPS"], ["Entre letras: 14% (tracking 140)", "Letter spacing: 14% (tracking 140)"], ["Entre líneas: una sola línea", "Line height: a single line"]], { demo: "typeButton" }),
      c(["Etiqueta · DM Sans 700", "Label · DM Sans 700"], [["Solo la inicial en mayúscula", "Only the first letter capitalized"], ["Entre letras: 0, normal", "Letter spacing: 0, normal"], ["Entre líneas: una sola línea", "Line height: a single line"]], { demo: "typeLabel" }),
      c(["Todo junto", "All together"], undefined, { note: ["Isotipo, título, texto y botones en una misma pieza.", "Symbol, heading, text and buttons in a single piece."], demo: "typeTogether" }),
    ] },
    { title: ["Así sí, así no", "Do and don't"], cards: [
      c(["Título compacto", "Compact heading"], undefined, { ...yes, note: ["Letras en 0 y líneas en 1.1.", "Letters at 0 and lines at 1.1."], demo: "headingYes" }),
      c(["Título separado", "Loose heading"], undefined, { ...no, note: ["Letras y líneas muy separadas en un título.", "Letters and lines too far apart in a heading."], demo: "headingNo" }),
      c(["Párrafo con aire", "Airy paragraph"], undefined, { ...yes, note: ["Líneas en 1.6.", "Lines at 1.6."], demo: "bodyYes" }),
      c(["Párrafo apretado", "Cramped paragraph"], undefined, { ...no, note: ["Párrafos en mayúsculas, apretados o encimados.", "Paragraphs in all caps, cramped or overlapping."], demo: "bodyNo" }),
    ] },
  ],
  photo: [
    { title: ["Qué buscamos", "What we look for"], note: ["Siempre con consentimiento. Sin filtros de color sobre la foto.", "Always with consent. No color filters on the photo."], cards: [
      c(["Natural, no posado", "Candid, not posed"], undefined, { note: ["Mejor movido que rígido.", "Better blurry than stiff."], demo: "photoCandid" }), c(["Desde adentro del grupo", "From inside the group"], undefined, { note: ["Como un amigo más en la mesa.", "Like one more friend at the table."], demo: "photoInside" }), c(["Todos caben", "Everyone fits"], undefined, { note: ["Viajeros, staff y locales. Siempre con su permiso.", "Travelers, staff and locals. Always with their consent."], demo: "photoEveryone" }),
      c(["Luz de día", "Daylight"], undefined, { note: ["Sol natural, laguna real.", "Natural sun, real lagoon."], demo: "photoDay" }), c(["Luz de noche", "Night light"], undefined, { note: ["Flash directo, luces cálidas.", "Direct flash, warm lights."], demo: "photoNight" }), c(["El lugar como escenario", "The place as the stage"], undefined, { note: ["Siempre con alguien viviéndolo.", "Always with someone living it."], demo: "photoPlace" }),
      c(["Detalles de marca", "Brand details"], undefined, { note: ["La marca aparece natural.", "The brand shows up naturally."], demo: "photoDetail" }),
    ] },
    { title: ["Texto sobre una foto", "Text on a photo"], note: ["Si el texto no se lee de inmediato, usa uno de estos recursos. Van en orden: empieza por el primero y baja solo si no funciona.", "If the text isn't readable right away, use one of these. They're in order: start with the first and move down only if it doesn't work."], cards: [
      c(["1. Espacio libre", "1. Clear space"], undefined, { note: ["El texto donde la foto ya está limpia: cielo, agua o pared.", "Text where the photo is already clean: sky, water or wall."], demo: "textClear" }), c(["2. Bloque aparte", "2. Separate block"], undefined, { note: ["La foto queda intacta y el texto va en su propio espacio.", "The photo stays intact and the text gets its own space."], demo: "textBlock" }), c(["3. Etiqueta sólida", "3. Solid label"], undefined, { note: ["Noche con letra blanca, o blanco con letra Noche. Para frases cortas.", "Night with white text, or white with Night text. For short phrases."], demo: "textLabel" }),
      c(["4. Vidrio claro", "4. Light glass"], undefined, { note: ["Para varias líneas, cuando quieres que la foto siga presente.", "For several lines, when you want the photo to stay present."], demo: "textGlass" }), c(["5. Velo Noche", "5. Night veil"], undefined, { note: ["Solo en fotos de noche y solo detrás del texto.", "Only on night photos and only behind the text."], demo: "textVeil" }),
      c(["Así no", "Not like this"], undefined, { ...no, note: ["Sobre una zona llena de detalles, con contorno y sombra dura.", "Over a busy area, with outlines and hard shadows."], demo: "textBad" }),
      c(["Antes de agregar nada", "Before adding anything"], [["Mover el encuadre para dejar un lado libre", "Reframe to leave one side clear"], ["Elegir otra toma con fondo más simple", "Choose another shot with a simpler background"], ["Quitar palabras: menos texto se lee mejor", "Remove words: less text reads better"], ["Nunca tapar caras, manos en acción ni el isotipo", "Never cover faces, hands in action or the symbol"]]),
      c(["Ajustes de la letra", "Text settings"], [["Más grande antes que más efectos", "Bigger before more effects"], ["Outfit 800 en títulos, DM Sans 500 o 700 en textos", "Outfit 800 for headings, DM Sans 500 or 700 for text"], ["Nunca letra delgada sobre una foto", "Never thin type on a photo"], ["En 1080 px: títulos de 80 px o más, textos de 40 px o más", "At 1080 px: headings of 80 px or more, text of 40 px or more"]]),
      c(["De qué color", "Which color"], [["Foto clara: letra Noche", "Light photo: Night text"], ["Foto oscura: letra blanca, con Arena en un detalle", "Dark photo: white text, with Sand as a detail"], ["Foto con claros y oscuros: etiqueta o bloque", "Photo with lights and darks: label or block"], ["Nunca Laguna ni coral como letra sobre foto", "Never Lagoon or coral text on a photo"]]),
      c(["Prueba rápida", "Quick test"], [["Verla en el celular, en chico y a brillo medio", "View it on a phone, small and at medium brightness"], ["Entrecerrar los ojos: el título debe seguir ahí", "Squint: the heading should still be there"], ["Pasarla a blanco y negro: si se pierde, falta contraste", "Turn it black and white: if it gets lost, it needs contrast"], ["Preguntar a alguien qué dice, en tres segundos", "Ask someone what it says, in three seconds"]]),
      c(["Contraste mínimo", "Minimum contrast"], [["4.5 a 1 en textos normales", "4.5 to 1 for normal text"], ["3 a 1 en títulos grandes", "3 to 1 for large headings"], ["Medir en la parte más difícil de la foto, no en la más fácil", "Measure on the hardest part of the photo, not the easiest"]]),
      c(["Lo que no se usa", "What we don't use"], [["Contorno, sombra negra o neón en las letras", "Outlines, black shadows or neon on text"], ["Oscurecer o desenfocar toda la foto", "Darkening or blurring the whole photo"], ["Tapar caras, manos en acción o el isotipo", "Covering faces, hands in action or the symbol"], ["Franjas de lado a lado con transparencia", "Side-to-side transparent strips"]], no),
    ] },
    { title: ["Edición e inteligencia artificial", "Editing and AI"], note: ["Real antes que perfecto. The Yak vende momentos que sí pasan: si una imagen parece hecha con IA, no se publica.", "Real before perfect. The Yak sells moments that really happen: if an image looks AI-made, it isn't published."], cards: [
      c(["Sí se puede con IA", "OK with AI"], [["Buscar ideas y referencias internas", "Look for ideas and internal references"], ["Quitar un objeto que estorba en una foto real", "Remove a distracting object from a real photo"], ["Extender un fondo liso para cambiar de formato", "Extend a plain background to change format"], ["Un primer borrador que una persona corrige", "A first draft that a person corrects"]], yes),
      c(["Nunca con IA", "Never with AI"], [["Publicar flyers o fotos generados directo", "Publish generated flyers or photos directly"], ["Inventar huéspedes, staff, cuartos, comida o la laguna", "Invent guests, staff, rooms, food or the lagoon"], ["Cambiar caras, cuerpos o tonos de piel", "Change faces, bodies or skin tones"], ["Crear reseñas, testimonios o premios", "Create reviews, testimonials or awards"]], no),
      c(["Señales de alerta", "Warning signs"], [["Piel de plástico y luz perfecta en todo", "Plastic skin and perfect light everywhere"], ["Manos, letras o letreros deformes", "Deformed hands, letters or signs"], ["Agua fluorescente y cielos irreales", "Fluorescent water and unreal skies"], ["Todo enfocado, brillante y recargado", "Everything in focus, shiny and overloaded"]]),
      c(["Ajustes en Lightroom", "Lightroom adjustments"], [["Contraste: entre −10 y +10", "Contrast: −10 to +10"], ["Saturación: entre −5 y +5", "Saturation: −5 to +5"], ["Intensidad (vibrance): hasta +10", "Vibrance: up to +10"], ["Claridad: hasta +10. Dehaze: hasta +5", "Clarity: up to +10. Dehaze: up to +5"]]),
      c(["Cuidar siempre", "Always protect"], [["Tonos de piel reales en todas las personas", "Real skin tones on everyone"], ["Blancos limpios, sin tinte azul ni naranja", "Clean whites, with no blue or orange tint"], ["El turquesa real de la laguna, sin subirlo", "The lagoon's real turquoise, not boosted"], ["Grano y movimiento: están bien si son naturales", "Grain and motion are fine if they're natural"]]),
      c(["No usar", "Don't use"], [["HDR, viñetas ni filtros de app", "HDR, vignettes or app filters"], ["Fotos de banco de imágenes", "Stock photos"], ["Fotos pixeladas: mínimo 2000 px de lado largo", "Pixelated photos: at least 2000 px on the long side"], ["Personas o animales recortados y pegados", "Cut-out and pasted people or animals"]], no),
      c(["Respeto por la laguna", "Respect for the lagoon"], [["Nadie parado o sentado en los estromatolitos", "Nobody standing or sitting on the stromatolites"], ["Sin basura, vidrio ni fauna tocada", "No litter, glass or touched wildlife"], ["Mostrar chalecos en tours de kayak", "Show life jackets on kayak tours"]]),
      c(["Respeto por las personas", "Respect for people"], [["Permiso por escrito antes de publicar", "Written permission before publishing"], ["Sin menores de edad", "No minors"], ["Nadie ebrio, dormido o en mala situación", "Nobody drunk, asleep or in a bad situation"], ["Si alguien pide bajar su foto, se baja", "If someone asks to remove their photo, we do"]]),
      c(["Cómo tomarla", "How to shoot"], [["El celular sirve: lente limpio y sin zoom", "A phone works: clean lens, no zoom"], ["Con luz de la mañana o de la tarde", "In morning or late afternoon light"], ["Vertical y también horizontal", "Vertical and horizontal"], ["Dejar espacio libre para poner texto", "Leave clear space for text"]]),
    ] },
    { title: ["Un flyer, dos maneras", "One flyer, two ways"], cards: [
      c(["Así no", "Don't"], [["Personas y escenas inventadas, con brillo artificial", "Invented people and scenes, with an artificial shine"], ["Más de 20 mensajes compitiendo entre sí", "More than 20 messages competing with each other"], ["Letras de brocha, manuscritas y en negro", "Brush lettering, handwriting and black type"], ["Manchas de pintura, hojas y bordes rotos por todos lados", "Paint stains, leaves and torn edges everywhere"], ["No dice cómo aplicar", "It doesn't say how to apply"]], { ...no, demo: "flyerNo" }),
      c(["Así sí", "Do"], [["Foto real de una noche en The Yak", "A real photo of a night at The Yak"], ["Dos fuentes y colores de la paleta", "Two typefaces and palette colors"], ["Un mensaje, una lista corta y lo que ofrece", "One message, a short list and what it offers"], ["Espacio libre para respirar", "Clear space to breathe"], ["Queda claro cómo aplicar", "It's clear how to apply"]], { ...yes, demo: "flyerYes" }),
    ] },
    { title: ["Cómo editar una foto", "How to edit a photo"], cards: [
      c(["Sí, natural", "Yes, natural"], undefined, { ...yes, note: ["Se ve como se veía estando ahí.", "It looks the way it did when you were there."], demo: "editYes" }),
      c(["No, exagerada", "No, overdone"], undefined, { ...no, note: ["Demasiado contraste y saturación.", "Too much contrast and saturation."], demo: "editNo" }),
    ] },
  ],
  borders: [
    { title: ["Las cuatro reglas", "The four rules"], cards: [
      c(["Así se ve", "How it looks"], undefined, { note: ["Es lo que le da a The Yak su lado elegante.", "It's what gives The Yak its elegant side."], demo: "frame" }),
      c(["Esquinas redondeadas", "Rounded corners"], undefined, { note: ["Siempre en fotos, tarjetas y bloques de color. Nunca en pico.", "Always on photos, cards and color blocks. Never sharp."] }),
      c(["Marco", "Frame"], undefined, { note: ["Un borde blanco delgado alrededor de la foto, como una impresión.", "A thin white border around the photo, like a print."] }),
      c(["Sombra", "Shadow"], undefined, { note: ["Solo hacia abajo, muy difuminada y en morado Noche. Nunca negra ni dura.", "Downward only, very soft and in Night purple. Never black or hard."] }),
      c(["Inclinación", "Tilt"], undefined, { note: ["Opcional, de 1 a 2 grados. En grupos de fotos, alternando el lado.", "Optional, 1 to 2 degrees. In photo groups, alternate the side."] }),
    ] },
    { title: ["Medidas", "Measurements"], cards: [
      c(["22 px", "22 px"], undefined, { note: ["Tarjetas y bloques", "Cards and blocks"], demo: "radius22" }),
      c(["14 px", "14 px"], undefined, { note: ["Foto dentro del marco", "Photo inside the frame"], demo: "radius14" }),
      c(["Píldora", "Pill"], undefined, { note: ["Botones y etiquetas", "Buttons and labels"], demo: "radiusPill" }),
      c(["Círculo", "Circle"], undefined, { note: ["Íconos", "Icons"], demo: "radiusCircle" }),
      c(["Marco y sombra en web", "Frame and shadow on web"], [["Marco blanco de 10 px", "10 px white frame"], ["Sombra 14 px hacia abajo, 34 px de difuminado, −14 px de expansión, Noche al 38%", "Shadow 14 px down, 34 px blur, −14 px spread, Night at 38%"]]),
      c(["Posts y stories", "Posts and stories"], [["Esquinas de 48 px y marco de 24 px", "48 px corners and 24 px frame"], ["Sombra 32 px hacia abajo, 72 px de difuminado, Noche al 30%", "Shadow 32 px down, 72 px blur, Night at 30%"]]),
      c(["Sombra suave", "Soft shadow"], undefined, { ...yes, note: ["Debajo de la pieza.", "Below the piece."], demo: "shadowYes" }),
      c(["Sombra dura", "Hard shadow"], undefined, { ...no, note: ["Ni esquinas en pico ni sombra dura. El logo tampoco lleva sombra.", "No sharp corners or hard shadows. The logo has no shadow either."], demo: "shadowNo" }),
    ] },
    { title: ["Cambios entre secciones", "Changes between sections"], note: ["El cambio de una sección a otra se tiene que notar. Cada bloque termina en una línea limpia y el siguiente empieza con otro color.", "The change from one section to the next has to be noticeable. Each block ends in a clean line and the next one starts with another color."], cards: [
      c(["Sí, corte limpio", "Yes, a clean cut"], [["Alternar blanco, Agua, Laguna y Noche", "Alternate white, Water, Lagoon and Night"], ["Nunca dos secciones seguidas del mismo color", "Never two sections in a row with the same color"], ["Aire arriba y abajo: 64 px en celular, 120 px en computadora", "Space above and below: 64 px on mobile, 120 px on desktop"], ["La foto termina en borde recto o dentro de su tarjeta redondeada", "The photo ends in a straight edge or inside its rounded card"]], { ...yes, demo: "cutYes" }),
      c(["No, bordes borrosos", "No, blurry edges"], [["Difuminar la orilla de una foto hacia el fondo", "Fade a photo's edge into the background"], ["Degradados de un color a otro entre secciones", "Gradients between sections"], ["Texturas de papel o pared", "Paper or wall textures"], ["La foto se deshace y parece un error de carga", "The photo dissolves and looks like a loading error"]], { ...no, demo: "cutNo" }),
      c(["El único degradado permitido", "The only gradient allowed"], [["Un velo Noche solo detrás del texto, en fotos de noche", "A Night veil only behind the text, on night photos"], ["Nunca sobre fotos de día o de la laguna: apaga los colores. Ahí el texto va en un bloque aparte o en vidrio claro", "Never on daytime or lagoon photos: it dulls the colors. There, text goes in a separate block or light glass"]]),
    ] },
  ],
  digital: [
    { title: ["Cada pantalla", "Every screen"], cards: [
      c(["Celular", "Phone"], [["Desde 320 px", "From 320 px"], ["1 columna", "1 column"]], { demo: "devicePhone" }),
      c(["Tableta", "Tablet"], [["Desde 768 px", "From 768 px"], ["2 columnas", "2 columns"]], { demo: "deviceTablet" }),
      c(["Computadora", "Computer"], [["Desde 1200 px", "From 1200 px"], ["3 o 4 columnas", "3 or 4 columns"]], { demo: "deviceDesktop" }),
      c(["Responsivo", "Responsive"], [["Debe ser 100% responsivo, sin excepciones", "It must be 100% responsive, no exceptions"], ["Contenido de 1200 px de ancho máximo", "Content up to 1200 px wide"], ["Márgenes laterales: 16 a 20 px en celular", "Side margins: 16 to 20 px on phones"], ["Probar en un iPhone y un Android reales", "Test on a real iPhone and a real Android"]]),
    ] },
    { title: ["Web", "Website"], cards: [
      c(["Lectura y toque", "Reading and touch"], [["Texto de 16 px o más. Notas, mínimo 14", "Text at 16 px or more. Notes, at least 14"], ["Botones de 48 px de alto, mínimo 44", "Buttons 48 px tall, at least 44"], ["Texto siempre real, nunca dentro de una imagen", "Always real text, never inside an image"], ["Nunca hay scroll hacia los lados", "Never any sideways scrolling"], ["8 px libres entre un botón y otro", "8 px clear between buttons"]]),
      c(["Reservar es fácil", "Booking is easy"], [["“Book your bed” visible sin buscarlo", "“Book your bed” visible without searching"], ["Un solo botón principal por pantalla", "One main button per screen"], ["Pedir solo los datos necesarios", "Ask only for what's needed"], ["En celular, botón fijo abajo", "On phones, a fixed button at the bottom"]]),
      c(["Velocidad", "Speed"], [["Lo principal carga en menos de 2.5 segundos", "The main content loads in under 2.5 seconds"], ["Fotos en WebP de menos de 200 KB", "WebP photos under 200 KB"], ["Solo dos familias de letra", "Only two typefaces"], ["Cargar fotos conforme se baja la página", "Load photos as the page scrolls"]]),
      c(["Accesibilidad", "Accessibility"], [["Contraste de texto de 4.5 a 1 o más", "Text contrast of 4.5 to 1 or more"], ["Descripción en todas las fotos", "Descriptions on every photo"], ["Se puede usar con teclado, con foco visible", "Works with a keyboard, with visible focus"], ["El color nunca es la única señal", "Color is never the only signal"]]),
      c(["Movimiento", "Motion"], [["Transiciones suaves de 200 a 300 ms", "Smooth transitions of 200 to 300 ms"], ["Aparecer o subir un poco, sin rebotes", "Appear or rise slightly, no bouncing"], ["Respetar “reducir movimiento” del teléfono", "Respect the phone's “reduce motion” setting"], ["Video sin sonido al inicio", "Video starts muted"]]),
      c(["Lo que no va", "What doesn't belong"], [["Ventanas que tapan toda la pantalla", "Pop-ups that cover the whole screen"], ["Carruseles que avanzan solos", "Carousels that move on their own"], ["Contadores o urgencias falsas", "Countdowns or fake urgency"], ["Música automática", "Autoplay music"]], no),
    ] },
    { title: ["Idiomas y correo", "Languages and email"], cards: [
      c(["Idiomas", "Languages"], [["Inglés primero, español a un toque", "English first, Spanish one tap away"], ["Traducción revisada por una persona", "Translation reviewed by a person"], ["Fechas con el mes escrito: 12 Mar", "Dates with the month written: 12 Mar"], ["Dejar espacio: el español ocupa más", "Leave room: Spanish takes up more space"]]),
      c(["Correo", "Email"], [["600 px de ancho y una columna", "600 px wide, one column"], ["Un tema y un botón por correo", "One topic and one button per email"], ["Asunto de menos de 45 caracteres", "Subject under 45 characters"], ["Que se entienda aunque no carguen las fotos", "It makes sense even if the photos don't load"]]),
    ] },
    { title: ["Efecto vidrio", "Glass effect"], cards: [
      c(["Vidrio claro", "Light glass"], undefined, { note: ["Blanco al 72%, texto en Noche.", "White at 72%, Night text."], demo: "glassLight" }),
      c(["Vidrio oscuro", "Dark glass"], undefined, { note: ["Noche al 75%, texto en blanco.", "Night at 75%, white text."], demo: "glassDark" }),
      c(["Cuándo sí", "When to use it"], [["Sobre fotos: menú, tarjeta de reserva, precio o fecha", "On photos: menu, booking card, price or date"], ["Desenfoque de 16 px, borde blanco fino al 45%", "16 px blur, thin white border at 45%"], ["Esquinas de 22 px, como el resto de la marca", "22 px corners, like the rest of the brand"], ["Uno o dos por pantalla", "One or two per screen"]], yes),
      c(["Cuándo no", "When not to"], [["Sobre colores lisos: ahí va una tarjeta normal", "On solid colors: use a normal card there"], ["Con párrafos largos", "With long paragraphs"], ["Encima de caras", "Over faces"], ["En impresión. Y si el navegador no lo soporta, va color sólido", "In print. And if the browser doesn't support it, use a solid color"]], no),
    ] },
    { title: ["Botones", "Buttons"], cards: [
      c(["Principal", "Main"], undefined, { demo: "buttonMain" }),
      c(["Al pasar el cursor", "On hover"], undefined, { demo: "buttonHover" }),
      c(["Con teclado", "With keyboard focus"], undefined, { demo: "buttonFocus" }),
      c(["Secundario", "Secondary"], undefined, { demo: "buttonSecondary" }),
      c(["No disponible", "Unavailable"], undefined, { demo: "buttonOff" }),
    ] },
  ],
  social: [
    { title: ["Medidas", "Sizes"], note: ["Lo importante va al centro, donde ninguna app lo tapa.", "What matters goes in the center, where no app covers it."], cards: [
      c(["Post, 1080 × 1350", "Post, 1080 × 1350"], undefined, { note: ["Lo importante dentro de 950 × 1215 px. El perfil recorta un poco los lados.", "Keep what matters inside 950 × 1215 px. The profile crops the sides a little."], demo: "zonePost" }), c(["Story, 1080 × 1920", "Story, 1080 × 1920"], undefined, { note: ["Libres: 250 px arriba, 340 abajo y 65 a los lados.", "Keep clear: 250 px at the top, 340 at the bottom, 65 on the sides."], demo: "zoneStory" }), c(["Reel, 1080 × 1920", "Reel, 1080 × 1920"], undefined, { note: ["Libres: 270 px arriba, 670 abajo y 65 a los lados. Título al centro.", "Keep clear: 270 px at the top, 670 at the bottom, 65 on the sides. Title in the center."], demo: "zoneReel" }),
    ] },
    { title: ["Publicaciones", "Posts"], cards: [
      c(["Diseño", "Design"], [["Foto o título protagonista, no los dos", "Photo or title as the lead, not both"], ["Máximo 15 palabras sobre la imagen", "15 words at most on the image"], ["Isotipo chico, en una esquina", "Small symbol in a corner"], ["Fotos de noche: velo Noche solo detrás del texto", "Night photos: Night veil only behind the text"], ["Fotos de día: sin velo, texto en bloque aparte", "Daytime photos: no veil, text in a separate block"]]),
      c(["Textos", "Copy"], [["Inglés primero, como un amigo", "English first, like a friend"], ["La primera línea tiene que dar curiosidad", "The first line has to spark curiosity"], ["Una sola invitación: “save your spot”", "A single invitation: “save your spot”"], ["Máximo 2 emojis y 5 hashtags", "At most 2 emojis and 5 hashtags"]]),
      c(["Flyers de eventos", "Event flyers"], [["Qué, cuándo, dónde y cuánto, en ese orden", "What, when, where and how much, in that order"], ["Agenda semanal: fondo claro. Wednesday Night: fondo Noche", "Weekly agenda: light background. Wednesday Night: Night background"], ["Siempre con fecha, para que nadie llegue otro día", "Always with a date, so nobody comes on the wrong day"]]),
      c(["Video", "Video"], [["Vertical y con gente desde el primer segundo", "Vertical, with people from the first second"], ["Lo más interesante en los primeros 3 segundos", "The best part in the first 3 seconds"], ["Subtítulos siempre, en DM Sans", "Always subtitles, in DM Sans"], ["Audio limpio y música con licencia comercial", "Clean audio and commercially licensed music"]]),
      c(["Historias destacadas", "Story highlights"], [["Portadas con ícono de línea en círculo", "Covers with a line icon in a circle"], ["Colores de la paleta, uno por tema", "Palette colors, one per topic"], ["Nombres de una palabra: Rooms, Bar, Dock", "One-word names: Rooms, Bar, Dock"]]),
      c(["Contenido de huéspedes", "Guest content"], [["Pedir permiso antes de compartir", "Ask permission before sharing"], ["Dar crédito con su usuario", "Credit their username"], ["No editar la foto ni tapar su cara", "Don't edit the photo or cover their face"], ["Contestar comentarios y mensajes con la voz de The Yak", "Answer comments and messages in The Yak's voice"]]),
    ] },
    { title: ["Cómo se ve un reel de The Yak", "What a Yak reel looks like"], note: ["Fresco y juvenil, pero bien cuidado. La energía la pone la gente, no los efectos.", "Fresh and youthful, but well made. The energy comes from people, not effects."], cards: [
      c(["Transiciones que sí", "Transitions that work"], [["Corte directo al ritmo de la música: 9 de cada 10 veces", "Straight cut to the beat: 9 times out of 10"], ["Corte en movimiento: un brindis, un clavado, un abrazo", "Cut on movement: a toast, a dive, a hug"], ["Máximo una transición especial por reel", "At most one special transition per reel"], ["Cubrir el lente con la mano o pasar detrás de alguien", "Cover the lens with a hand or pass behind someone"]], yes),
      c(["Transiciones que no", "Transitions to avoid"], [["Espirales, giros, zooms bruscos o rebotes", "Spirals, spins, sudden zooms or bounces"], ["Flashes, glitch, cubos o páginas que se voltean", "Flashes, glitch, cubes or page flips"], ["Plantillas de la app con efectos incluidos", "App templates with built-in effects"], ["Cámara rápida sin motivo", "Fast motion for no reason"]], no),
      c(["Iluminación", "Lighting"], [["De día: primera hora de la mañana o última de la tarde", "By day: early morning or late afternoon"], ["Evitar el sol de mediodía de frente: buscar sombra", "Avoid direct midday sun: look for shade"], ["La luz siempre hacia la cara, no detrás", "Light always toward the face, not behind"], ["De noche: luces cálidas del lugar o una luz suave cerca", "At night: the place's warm lights or a soft light nearby"]]),
      c(["Cámara", "Camera"], [["Limpiar el lente antes de grabar", "Clean the lens before recording"], ["1080p o 4K, a 30 cuadros. A 60 solo para cámara lenta", "1080p or 4K at 30 frames. 60 only for slow motion"], ["Pulso firme: dos manos, tripié o estabilizador", "Steady hands: two hands, tripod or stabilizer"], ["Tomas de 2 a 4 segundos, con planos abiertos y detalles", "2 to 4 second shots, with wide shots and details"]]),
      c(["Color", "Color"], [["Natural, igual que en las fotos", "Natural, just like in photos"], ["Todas las tomas con el mismo tono", "Every shot in the same tone"], ["Piel real y laguna sin subir el turquesa", "Real skin, and a lagoon without boosted turquoise"], ["Sin filtros de moda ni efecto de película vieja", "No trendy filters or old-film effect"]]),
      c(["Ritmo y sonido", "Pace and sound"], [["De 7 a 20 segundos. Más largo solo si cuenta una historia", "7 to 20 seconds. Longer only if it tells a story"], ["Dejar sonido real: agua, risas, hielo, guitarra", "Keep real sound: water, laughter, ice, guitar"], ["Música relajada o alegre, sin groserías", "Relaxed or upbeat music, no profanity"], ["La música nunca tapa las voces", "Music never covers voices"]]),
      c(["Textos en pantalla", "On-screen text"], [["Una frase corta a la vez, máximo 7 palabras", "One short phrase at a time, 7 words at most"], ["Aparecen suave, sin rebotar ni girar", "They appear softly, no bouncing or spinning"], ["En blanco y dentro de la zona segura. De día, sobre una etiqueta Noche", "In white and inside the safe area. By day, on a Night label"], ["El tiempo suficiente para leerlos dos veces", "Long enough to read them twice"]]),
      c(["Qué contar", "What to tell"], [["Un momento con inicio y final, no tomas sueltas", "A moment with a beginning and an end, not loose shots"], ["Gente haciendo algo, no posando", "People doing something, not posing"], ["Una persona o un grupo al que seguir", "One person or group to follow"], ["Cerrar con el isotipo, un segundo y sin animación loca", "End with the symbol, for one second and without wild animation"]]),
      c(["Antes de subirlo", "Before posting"], [["Verlo completo en el celular, con y sin sonido", "Watch it all on a phone, with and without sound"], ["Que se entienda sin leer la descripción", "It makes sense without reading the caption"], ["Permiso de todos los que aparecen", "Permission from everyone who appears"], ["Si marea o cansa, sobran efectos", "If it's dizzying or tiring, there are too many effects"]]),
    ] },
  ],
  print: [
    { title: ["Rebase, corte y seguridad", "Bleed, trim and safety"], cards: [
      c(["Las tres líneas", "The three lines"], [["Rebase, 3 mm hacia afuera: el fondo se extiende más allá del corte para que no queden filos blancos", "Bleed, 3 mm outward: the background extends past the trim so no white edges remain"], ["Línea de corte: el tamaño final de la pieza", "Trim line: the final size of the piece"], ["Seguridad, 5 mm hacia adentro: ningún texto, logo o cara pasa de aquí", "Safety, 5 mm inward: no text, logo or face goes past it"], ["En lonas y gran formato: 2 cm de rebase y 5 cm de seguridad", "Banners and large format: 2 cm bleed and 5 cm safety"]], { demo: "bleed" }),
    ] },
    { title: ["El archivo", "The file"], cards: [
      c(["Para la imprenta", "For the printer"], [["Siempre en CMYK, nunca en RGB", "Always CMYK, never RGB"], ["300 dpi al tamaño final. Lonas: 100 a 150", "300 dpi at final size. Banners: 100 to 150"], ["PDF/X-4, o el que pida la imprenta", "PDF/X-4, or whatever the printer asks for"], ["Letras en curvas, logo en vector y marcas de corte", "Outlined text, vector logo and crop marks"], ["Rebase de 3 mm y 5 mm de seguridad hacia adentro", "3 mm bleed and 5 mm safety margin"]]),
      c(["Textos", "Text"], [["Cuerpo de 8 pt como mínimo", "Body text of at least 8 pt"], ["Blanco sobre Noche: 9 pt o más, en 500 o 700", "White on Night: 9 pt or more, in 500 or 700"], ["En Noche, no en negro", "In Night, not black"], ["Una persona distinta revisa antes de enviar", "Someone else reviews before sending"]]),
      c(["Códigos QR", "QR codes"], [["Mínimo 2.5 cm, más grande si se lee de lejos", "At least 2.5 cm, larger if read from afar"], ["Noche sobre blanco, con margen libre alrededor", "Night on white, with clear space around it"], ["Siempre con una frase: “Scan to book”", "Always with a phrase: “Scan to book”"], ["Probarlo impreso con dos teléfonos", "Test the print with two phones"]]),
      c(["Antes del tiraje", "Before the run"], [["Pedir prueba impresa y verla con luz de día", "Ask for a proof and check it in daylight"], ["Confirmar medida, papel, cantidad y fecha por escrito", "Confirm size, paper, quantity and date in writing"], ["Guardar una muestra aprobada", "Keep an approved sample"]]),
      c(["Cuidar la laguna", "Look after the lagoon"], [["Imprimir solo lo necesario, en papel reciclado o certificado", "Print only what's needed, on recycled or certified paper"], ["Sin confeti, globos ni plástico de un uso", "No confetti, balloons or single-use plastic"], ["Sin fechas en piezas que se pueden reutilizar", "No dates on pieces that can be reused"]]),
      c(["Papel y acabado", "Paper and finish"], [["Mate, nunca brilloso", "Matte, never glossy"], ["Tarjetas: 300 a 350 g", "Cards: 300 to 350 g"], ["Menús: laminado mate o papel sintético", "Menus: matte laminate or synthetic paper"], ["Exterior: tinta y vinil resistentes a sol y humedad", "Outdoors: ink and vinyl resistant to sun and humidity"]]),
      c(["Efectos", "Effects"], [["Sin vidrio en papel", "No glass effect on paper"], ["Sombra suave solo en impresión digital u offset", "Soft shadow only in digital or offset printing"], ["Sin sombras en bordado, serigrafía ni vinil de corte", "No shadows in embroidery, screen printing or cut vinyl"], ["Marco blanco de 5 mm o más, para que no se vea chueco", "White frame of 5 mm or more, so it doesn't look crooked"]]),
      c(["Una sola tinta", "One ink"], [["Todo en Noche o todo en blanco", "All in Night or all in white"], ["Tickets y sellos: negro solo si la máquina no permite otro color", "Receipts and stamps: black only if the machine allows no other color"], ["Sin tonos grises ni degradados", "No grays or gradients"]]),
      c(["Esquinas y cortes", "Corners and cuts"], [["Tarjetas con esquinas redondeadas de 5 mm", "Cards with 5 mm rounded corners"], ["Stickers redondos o con esquina redondeada", "Round stickers or with rounded corners"], ["Mandar el corte en una capa aparte", "Send the cut on a separate layer"], ["El borde del corte no toca el logo", "The cut edge doesn't touch the logo"]]),
    ] },
    { title: ["Medidas más usadas", "Common sizes"], cards: [
      c(["Tarjeta, 9 × 5 cm", "Card, 9 × 5 cm"], undefined, { note: ["Mate, 350 g", "Matte, 350 g"] }), c(["Flyer, 14 × 21.6 cm", "Flyer, 14 × 21.6 cm"], undefined, { note: ["Bond o couché mate, 150 g", "Bond or matte coated, 150 g"] }), c(["Póster, 28 × 43 cm", "Poster, 28 × 43 cm"], undefined, { note: ["Couché mate, 200 g", "Matte coated, 200 g"] }), c(["Menú, 21.6 × 28 cm", "Menu, 21.6 × 28 cm"], undefined, { note: ["Papel sintético o laminado mate", "Synthetic paper or matte laminate"] }), c(["Sticker, 6 cm, redondo", "Sticker, 6 cm, round"], undefined, { note: ["Vinil mate resistente al agua", "Water-resistant matte vinyl"] }),
    ] },
    { title: ["Letreros, merch y archivos", "Signs, merch and files"], cards: [
      c(["Letreros", "Signs"], [["Inglés y español, con ícono", "English and Spanish, with an icon"], ["1 cm de letra por cada 3 metros de distancia", "1 cm of letter height per 3 meters of distance"], ["Máximo 7 palabras, con tono amable", "7 words at most, in a friendly tone"], ["Noche sobre blanco, o blanco sobre Noche", "Night on white, or white on Night"]]),
      c(["Letreros de seguridad", "Safety signs"], [["Usan los colores y símbolos oficiales, no los de la marca", "They use official colors and symbols, not the brand's"], ["Extintores, salidas y primeros auxilios siempre a la vista", "Extinguishers, exits and first aid always in sight"], ["Nada decorativo los tapa", "Nothing decorative covers them"]]),
      c(["Ropa y merch", "Clothing and merch"], [["Prendas blancas, Noche o Laguna", "White, Night or Lagoon garments"], ["Isotipo en una tinta, 8 cm al pecho", "One-ink symbol, 8 cm on the chest"], ["Bordado: 3 cm de ancho mínimo", "Embroidery: at least 3 cm wide"], ["Que den ganas de usarlo fuera del hostal", "Something people want to wear outside the hostel"]]),
      c(["Junto a otras marcas", "Next to other brands"], [["Todos los logos a la misma altura visual", "All logos at the same visual height"], ["Una línea fina o un espacio entre ellos", "A thin line or a space between them"], ["Cada quien usa sus propios colores", "Each uses its own colors"], ["Aprobar la pieza con ambas partes", "Get both sides to approve the piece"]]),
      c(["Nombre de archivos", "File names"], [["yak_pieza_tema_medida_fecha", "yak_piece_topic_size_date"], ["Ejemplo: yak_post_karaoke_1080x1350_2026-12", "Example: yak_post_karaoke_1080x1350_2026-12"], ["Sin “final”, “final2” ni “ahora sí”", "No “final”, “final2” or “really final”"]]),
      c(["Qué formato usar", "Which format to use"], [["Logo: SVG en web, PDF vectorial en imprenta", "Logo: SVG on web, vector PDF for print"], ["PNG solo si se necesita fondo transparente", "PNG only if you need a transparent background"], ["Fotos: WebP en web, JPG en redes", "Photos: WebP on web, JPG on social media"], ["Nunca capturas de pantalla", "Never screenshots"]]),
    ] },
  ],
  apps: [
    { title: ["Ejemplos", "Examples"], note: ["Los textos son de ejemplo.", "The texts are examples."], cards: [
      c(["Post de Instagram, 4:5", "Instagram post, 4:5"], undefined, { demo: "appPost" }),
      c(["Story, 9:16", "Story, 9:16"], undefined, { demo: "appStory" }),
      c(["Portada de la web", "Website hero"], undefined, { demo: "appWeb" }),
      c(["Pulsera de huésped", "Guest wristband"], undefined, { demo: "appBand" }),
      c(["Tote bag", "Tote bag"], undefined, { demo: "appTote" }),
    ] },
  ],
  checklist: [
    { title: ["Revisa una por una", "Check them one by one"], cards: [
      c(["Mensaje", "Message"], [["El huésped es el protagonista", "The guest is the protagonist"], ["Hay una sola idea y una sola acción", "There's one idea and one action"], ["Se entiende en tres segundos", "It's understood in three seconds"], ["Sin faltas, en los dos idiomas", "No mistakes, in both languages"]]),
      c(["Marca", "Brand"], [["Isotipo bien usado y con espacio", "Symbol used well, with space"], ["Solo colores de la paleta, sin negro", "Only palette colors, no black"], ["Solo Outfit y DM Sans", "Only Outfit and DM Sans"], ["Esquinas redondeadas y sombra suave", "Rounded corners and soft shadow"]]),
      c(["Imagen", "Image"], [["Foto real, tomada en The Yak", "Real photo, taken at The Yak"], ["Colores naturales", "Natural colors"], ["Con permiso de quien aparece", "With permission from those shown"], ["No parece hecha con IA", "Doesn't look AI-made"]]),
      c(["Digital", "Digital"], [["Revisado en celular primero", "Checked on mobile first"], ["Nada importante fuera de la zona segura", "Nothing important outside the safe area"], ["Los enlaces funcionan", "Links work"], ["Texto legible a pleno sol", "Text readable in full sun"]]),
      c(["Impresión", "Print"], [["CMYK, 300 dpi y rebase de 3 mm", "CMYK, 300 dpi and 3 mm bleed"], ["Textos a 5 mm del corte", "Text 5 mm from the cut"], ["QR probado en papel", "QR tested on paper"], ["Prueba impresa aprobada", "Printed proof approved"]]),
      c(["Datos", "Details"], [["Fecha, hora y precio correctos", "Correct date, time and price"], ["Teléfono y enlace verificados", "Phone and link verified"], ["Alguien más lo revisó", "Someone else reviewed it"]]),
    ] },
  ],
};
