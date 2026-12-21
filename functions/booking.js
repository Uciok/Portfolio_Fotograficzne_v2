// Session bookings: validation, atomic slot reservation and the public list
// of taken slots. Package names and prices mirror src/data/packages.js
// (booking.test.js fails if they drift apart).

const PACKAGES = {
  "moto-basic": { type: "motoryzacja", name: "Basic", price: 499 },
  "moto-standard": { type: "motoryzacja", name: "Standard", price: 799 },
  "moto-premium": { type: "motoryzacja", name: "Premium", price: 1299 },
  "portrait-basic": { type: "portret", name: "Basic", price: 299 },
  "portrait-standard": { type: "portret", name: "Standard", price: 499 },
  "portrait-premium": { type: "portret", name: "Premium", price: 799 },
};

const TIMES = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];
const MAX_DAYS_AHEAD = 365;
const DEPOSIT_RATE = 0.3;
const TIME_ZONE = "Europe/Warsaw";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+48[\s-]?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const MONTHS_GEN = ["stycznia", "lutego", "marca", "kwietnia", "maja", "czerwca", "lipca", "sierpnia", "września", "października", "listopada", "grudnia"];
const DAY_NAMES = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];

class BookingError extends Error {
  constructor(code, message) {
    super(message);
    this.code = code; // "invalid-argument" | "already-exists"
  }
}

// 'YYYY-MM-DD' for the given instant in Poland.
const warsawDate = (now) => new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);

const parseDay = (date) => {
  if (typeof date !== "string" || !DATE_RE.test(date)) return null;
  const d = new Date(`${date}T12:00:00Z`);
  return Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== date ? null : d;
};

const formatDate = (d) =>
  `${DAY_NAMES[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTHS_GEN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;

const text = (v, { max, min = 0, required = false, field }) => {
  const s = typeof v === "string" ? v.trim() : "";
  if (required && !s) throw new BookingError("invalid-argument", `Pole „${field}” jest wymagane`);
  if (s && s.length < min) throw new BookingError("invalid-argument", `Pole „${field}” jest za krótkie`);
  if (s.length > max) throw new BookingError("invalid-argument", `Pole „${field}” jest za długie`);
  return s;
};

// Validates what the browser sent and returns the booking document to store.
const validateBooking = (input, { now, userId }) => {
  const d = input || {};
  const bad = (msg) => new BookingError("invalid-argument", msg);

  const pkg = Object.prototype.hasOwnProperty.call(PACKAGES, d.packageId) ? PACKAGES[d.packageId] : null;
  if (!pkg) throw bad("Nieznany pakiet");
  if (d.sessionType !== pkg.type) throw bad("Pakiet nie pasuje do typu sesji");

  const day = parseDay(d.date);
  if (!day) throw bad("Nieprawidłowa data");
  const today = warsawDate(now);
  const last = new Date(`${today}T12:00:00Z`);
  last.setUTCDate(last.getUTCDate() + MAX_DAYS_AHEAD);
  if (d.date < today) throw bad("Ta data już minęła");
  if (day > last) throw bad("Rezerwacje przyjmuję najwyżej rok do przodu");
  if (day.getUTCDay() === 0) throw bad("W niedziele nie prowadzę sesji");
  if (!TIMES.includes(d.time)) throw bad("Nieprawidłowa godzina");

  const name = text(d.name, { field: "Imię i nazwisko", required: true, min: 3, max: 100 });
  const email = text(d.email, { field: "Email", required: true, max: 254 });
  if (!EMAIL_RE.test(email)) throw bad("Podaj poprawny adres email");
  const phone = text(d.phone, { field: "Telefon", required: true, max: 20 });
  if (!PHONE_RE.test(phone)) throw bad("Podaj poprawny numer telefonu");
  const carModel = text(d.carModel, { field: "Auto", required: pkg.type === "motoryzacja", max: 100 });
  const location = text(d.location, { field: "Lokalizacja", required: true, max: 200 });
  const notes = text(d.notes, { field: "Uwagi", max: 2000 });
  if (d.agreedToTerms !== true) throw bad("Musisz zaakceptować regulamin i politykę prywatności");

  return {
    sessionType: pkg.type,
    packageId: d.packageId,
    packageName: pkg.name,
    packagePrice: pkg.price,
    deposit: Math.round(pkg.price * DEPOSIT_RATE),
    date: d.date,
    dateFormatted: formatDate(day),
    time: d.time,
    name,
    email,
    phone,
    carModel: carModel || null,
    location,
    notes: notes || null,
    userId: userId || null,
    status: "pending",
  };
};

const slotId = (date, time) => `${date}_${time.replace(":", "")}`;

// Reserves the slot and saves the booking in one transaction. The slot
// document is the lock: two requests for the same slot conflict on it and
// only one commits. Bookings made before slot documents existed are found
// by the query on `bookings`. A cancelled booking frees its slot.
const reserveBooking = async (booking, { db, serverTimestamp }) => {
  const slotRef = db.collection("bookingSlots").doc(slotId(booking.date, booking.time));
  const bookingRef = db.collection("bookings").doc();
  const taken = () => new BookingError("already-exists", "Ten termin jest już zajęty. Wybierz inną godzinę.");

  await db.runTransaction(async (tx) => {
    const slot = await tx.get(slotRef);
    if (slot.exists) {
      const holder = await tx.get(db.collection("bookings").doc(slot.data().bookingId));
      if (holder.exists && holder.data().status !== "cancelled") throw taken();
    }

    const legacy = await tx.get(
      db.collection("bookings").where("date", "==", booking.date).where("time", "==", booking.time),
    );
    if (legacy.docs.some((doc) => doc.data().status !== "cancelled")) throw taken();

    tx.set(slotRef, { bookingId: bookingRef.id, date: booking.date, time: booking.time });
    tx.set(bookingRef, { ...booking, createdAt: serverTimestamp() });
  });

  return { id: bookingRef.id, deposit: booking.deposit };
};

// Taken slots from today on, as { 'YYYY-MM-DD': ['10:00', ...] }.
// Only dates and times leave the server, no customer data.
const listBookedSlots = async ({ db, now }) => {
  const snap = await db.collection("bookings").where("date", ">=", warsawDate(now)).get();
  const slots = {};
  snap.forEach((doc) => {
    const { date, time, status } = doc.data();
    if (!date || !time || status === "cancelled") return;
    (slots[date] = slots[date] || []).push(time);
  });
  return slots;
};

module.exports = { PACKAGES, TIMES, BookingError, validateBooking, reserveBooking, listBookedSlots, slotId };
