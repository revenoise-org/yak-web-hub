const en = {
  skip: "Skip to content", menu: "Menu", close: "Close", language: "Language",
  nav: { home: "Home", activities: "Activities", rooms: "Rooms", experiences: "Experiences", restaurant: "Restaurant", gallery: "Gallery", groups: "Groups", contact: "Contact", book: "Book", privacy: "Privacy notice", cookies: "Cookies" },
  booking: { pick: "Pick a date", previousMonth: "Previous month", nextMonth: "Next month", label: "Book your stay", checkIn: "Check-in", checkOut: "Check-out", submit: "Check availability", submitShort: "Book", dates: "Your dates", noDates: "You haven't picked dates yet. You can do it in the next step.", payOnArrival: "You pay when you arrive. Nothing is charged online." },
  flow: { dates: "Dates", room: "Room", confirm: "Confirm", adults: "Adults", children: "Children", less: "Remove", more: "Add", search: "See rooms", loading: "Checking availability…", choose: "Choose", chosen: "Your room", change: "Change", night: "night", nights: "nights", bed: "bed", total: "Estimated total", perBed: "per bed", note: "The final price, with taxes, is confirmed before you leave your card.", left: "Left", full: "Full on those dates", failed: "We couldn't check availability right now. You can continue and see it in the last step.", retry: "Try again", upTo: "Sleeps", hours: "Hours", arrive: "Check-in from", leave: "Check-out until", noPrice: "Price and availability show in the last step.", noRooms: "Nothing left on those dates. Try different ones." },
  free: "Free", from: "From", askSchedule: "Ask reception for this week's time", whatsapp: "Message reception",
  source: "Source",
  agenda: {guests: "Guests", visitors: "Visitors", until: "Until", status: {approved: "Confirmed", scheduled: "Scheduled", pending: "To be confirmed"}},
  form: { name: "Name", phone: "Phone", email: "Email", date: "Date", time: "Time", people: "People", notes: "Anything we should know?", optional: "optional", contactHint: "Leave a phone or an email so we can confirm.", send: "Request a table", sending: "Sending…",
    ok: "Got it! Your table isn't confirmed yet: we'll write to you to confirm.", invalid: "Check the marked fields and try again.", busy: "Too many requests in a row. Wait a few minutes and try again.", failed: "We couldn't send it. Try again or message reception.",
    hours: "Booking hours",
    errors: { name: "Write your name", contact: "Leave a phone or a valid email", date: "Choose a date from today on", day: "We don't take reservations that day", time: "Choose a time", people: "Between 1 and {max} people" } },
  consent: { label: "Cookies", text: "We'd like to use cookies to see how the site is used and improve it. It works the same if you say no.", accept: "Accept", reject: "Reject", settings: "Cookie settings" },
  notFound: { title: "We can't find that page", text: "It may have moved. Head back to the start.", back: "Go to home" },
  footer: { explore: "Explore", follow: "Follow us", legal: "Legal" },
  ribbon: { label: "Promotions", off: "off", code: "Code" },
  rooms: { back: "All rooms", included: "What's included", more: "More rooms", filter: "Room type", private: "Private", shared: "Shared", view: "View room", photos: "Photos of", previous: "Previous", next: "Next", pick: "Pick your dates and book", book: "Book this room", note: "See the price right here. Only at the end does Cloudbeds, our secure system, open so you can leave your card as a guarantee.",
    kinds: { private: "Private", shared: "Shared" },
    features: { ac: "Air conditioning", private_bath: "Private bathroom", shared_bath: "Shared bathroom", women: "Women only", cleaning: "Daily cleaning" } },
  map: { sights: "Sights", restaurants: "Restaurants", bars: "Bars", here: "We're here", hint: "Touch a dot to see its name." },
  amenities: { bar: "Bar & restaurant", dock: "Private dock", activities: "Weekly activities", rental: "Kayak & board rental", ac: "Air conditioning", wifi: "WiFi", reception: "24-hour reception", cleaning: "Daily cleaning" },
};
export type WebStrings = typeof en;
export default en;
