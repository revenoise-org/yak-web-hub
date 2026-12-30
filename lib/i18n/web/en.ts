const en = {
  skip: "Skip to content", menu: "Menu", close: "Close", language: "Language",
  nav: { home: "Home", activities: "Activities", rooms: "Rooms", experiences: "Experiences", restaurant: "Restaurant", gallery: "Gallery", groups: "Groups", contact: "Contact", book: "Book", privacy: "Privacy notice", cookies: "Cookies" },
  booking: { pick: "Pick a date", previousMonth: "Previous month", nextMonth: "Next month", label: "Book your stay", checkIn: "Check-in", checkOut: "Check-out", submit: "Check availability", submitShort: "Book", dates: "Your dates", noDates: "You haven't picked dates yet. You can do it in the next step.", payOnArrival: "You pay when you arrive. Nothing is charged online." },
  free: "Free", from: "From", askSchedule: "Ask reception for this week's time", whatsapp: "Message reception",
  source: "Source", mapAlt: "Drawn map: The Yak sits on the waterfront boulevard, between streets 24 and 26, right on the lagoon.",
  agenda: {guests: "Guests", visitors: "Visitors", empty: "A free day for the lagoon.", until: "Until", status: {approved: "Confirmed", scheduled: "Scheduled", pending: "To be confirmed"}},
  form: { name: "Name", phone: "Phone", email: "Email", date: "Date", time: "Time", people: "People", notes: "Anything we should know?", optional: "optional", contactHint: "Leave a phone or an email so we can confirm.", send: "Request a table", sending: "Sending…",
    ok: "Got it! Your table isn't confirmed yet: we'll write to you to confirm.", invalid: "Check the marked fields and try again.", busy: "Too many requests in a row. Wait a few minutes and try again.", failed: "We couldn't send it. Try again or message reception.",
    errors: { name: "Write your name", contact: "Leave a phone or a valid email", date: "Choose a date from today on", time: "Choose a time", people: "Between 1 and 40 people" } },
  consent: { label: "Cookies", text: "We'd like to use cookies to see how the site is used and improve it. It works the same if you say no.", accept: "Accept", reject: "Reject", settings: "Cookie settings" },
  notFound: { title: "We can't find that page", text: "It may have moved. Head back to the start.", back: "Go to home" },
  footer: { explore: "Explore", follow: "Follow us", legal: "Legal", title: "See you at the lagoon?", text: "A social hostel with its own dock on the Lagoon of Seven Colors.", note: "Reception is open 24 hours." },
  ribbon: { label: "Promotions", off: "off", code: "Code" },
  rooms: { back: "All rooms", included: "What's included", more: "More rooms", filter: "Room type", private: "Private", shared: "Shared", view: "View room", photos: "Photos of", previous: "Previous", next: "Next", pick: "Pick your dates and book", book: "Book this room", note: "You finish in Cloudbeds, our secure booking system. There you choose the room and leave a card as a guarantee.",
    kinds: { private: "Private", shared: "Shared" },
    features: { ac: "Air conditioning", lagoon: "Lagoon view", private_bath: "Private bathroom", shared_bath: "Shared bathroom", women: "Women only", cleaning: "Daily cleaning" } },
  map: { label: "Map of Bacalar", sights: "Sights", restaurants: "Restaurants", bars: "Bars", here: "We're here", hint: "Touch a dot to see its name.", places: { fort: "Fort of San Felipe", pirates: "Pirates' Canal", black: "Cenote Negro", blue: "Cenote Azul", ado: "ADO bus station" } },
  amenities: { bar: "Bar & restaurant", dock: "Private dock", activities: "Weekly activities", tours: "Lagoon tours", rental: "Kayak & board rental", ac: "Air conditioning", wifi: "WiFi", reception: "24-hour reception", cleaning: "Daily cleaning" },
};
export type WebStrings = typeof en;
export default en;
