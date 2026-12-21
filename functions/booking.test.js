const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { PACKAGES, TIMES, validateBooking, reserveBooking, listBookedSlots } = require("./booking");

// 2026-12-21 10:00 in Warsaw (a Monday)
const NOW = new Date("2026-12-21T09:00:00Z");

const valid = {
  sessionType: "motoryzacja",
  packageId: "moto-standard",
  date: "2026-12-22",
  time: "10:00",
  name: "Jan Kowalski",
  email: "jan@example.pl",
  phone: "+48 123 456 789",
  carModel: "BMW E30",
  location: "Warszawa",
  notes: "",
  agreedToTerms: true,
};

// In-memory Firestore. Transactions run one at a time, which is what
// Firestore guarantees for transactions touching the same documents.
const fakeDb = () => {
  const docs = new Map();
  let autoId = 0;
  let queue = Promise.resolve();

  const docRef = (col, id) => ({ kind: "doc", path: `${col}/${id}`, id });
  const queryRef = (col, filters = []) => ({
    kind: "query",
    col,
    filters,
    where: (field, op, value) => queryRef(col, [...filters, { field, op, value }]),
    get: async () => runQuery({ col, filters }),
  });
  const match = (data, { field, op, value }) =>
    op === "==" ? data[field] === value : op === ">=" ? data[field] >= value : false;
  const runQuery = ({ col, filters }) => {
    const out = [...docs.entries()]
      .filter(([p, data]) => p.startsWith(`${col}/`) && filters.every((f) => match(data, f)))
      .map(([p, data]) => ({ id: p.split("/")[1], data: () => data }));
    return { docs: out, forEach: (fn) => out.forEach(fn) };
  };

  const db = {
    docs,
    collection: (col) => ({
      doc: (id) => docRef(col, id || `auto${++autoId}`),
      where: (field, op, value) => queryRef(col, [{ field, op, value }]),
    }),
    runTransaction: (fn) => {
      const run = queue.then(async () => {
        const writes = [];
        const tx = {
          get: async (ref) =>
            ref.kind === "doc"
              ? { exists: docs.has(ref.path), data: () => docs.get(ref.path) }
              : runQuery(ref),
          set: (ref, data) => writes.push([ref.path, data]),
        };
        await fn(tx);
        writes.forEach(([p, data]) => docs.set(p, data));
      });
      queue = run.catch(() => {});
      return run;
    },
  };
  return db;
};

const deps = (db) => ({ db, serverTimestamp: () => "TS" });
const book = (db, overrides = {}) =>
  reserveBooking(validateBooking({ ...valid, ...overrides }, { now: NOW, userId: "u1" }), deps(db));

test("valid booking is stored with server-computed price and deposit", async () => {
  const db = fakeDb();
  const r = await book(db, { packagePrice: 1, deposit: 0 });
  assert.strictEqual(r.deposit, 240);
  const saved = db.docs.get(`bookings/${r.id}`);
  assert.strictEqual(saved.packagePrice, 799);
  assert.strictEqual(saved.packageName, "Standard");
  assert.strictEqual(saved.status, "pending");
  assert.strictEqual(saved.dateFormatted, "Wtorek, 22 grudnia 2026");
  assert.strictEqual(saved.userId, "u1");
  assert.ok(db.docs.has("bookingSlots/2026-12-22_1000"));
});

test("two simultaneous requests for one slot: exactly one wins", async () => {
  const db = fakeDb();
  const results = await Promise.allSettled([book(db), book(db, { name: "Anna Nowak" })]);
  assert.strictEqual(results.filter((r) => r.status === "fulfilled").length, 1);
  const lost = results.find((r) => r.status === "rejected");
  assert.strictEqual(lost.reason.code, "already-exists");
  assert.strictEqual([...db.docs.keys()].filter((k) => k.startsWith("bookings/")).length, 1);
});

test("different times on the same day both succeed", async () => {
  const db = fakeDb();
  await book(db);
  await book(db, { time: "11:00" });
  assert.strictEqual([...db.docs.keys()].filter((k) => k.startsWith("bookings/")).length, 2);
});

test("legacy booking without a slot document still blocks the slot", async () => {
  const db = fakeDb();
  db.docs.set("bookings/old1", { date: "2026-12-22", time: "10:00", status: "confirmed" });
  await assert.rejects(book(db), (e) => e.code === "already-exists");
});

test("a cancelled booking frees its slot", async () => {
  const db = fakeDb();
  const first = await book(db);
  db.docs.get(`bookings/${first.id}`).status = "cancelled";
  const second = await book(db, { name: "Anna Nowak" });
  assert.strictEqual(db.docs.get("bookingSlots/2026-12-22_1000").bookingId, second.id);
});

test("rejects unknown package, mismatched type and bad times", () => {
  const v = (o) => () => validateBooking({ ...valid, ...o }, { now: NOW });
  assert.throws(v({ packageId: "free" }), /Nieznany pakiet/);
  assert.throws(v({ packageId: "__proto__" }), /Nieznany pakiet/);
  assert.throws(v({ sessionType: "portret" }), /nie pasuje/);
  assert.throws(v({ time: "03:00" }), /godzina/);
  assert.throws(v({ time: "10:00; drop" }), /godzina/);
});

test("rejects past, Sunday, malformed and far-future dates", () => {
  const v = (date) => () => validateBooking({ ...valid, date }, { now: NOW });
  assert.throws(v("2026-12-20"), /minęła/);
  assert.throws(v("2026-12-27"), /niedziele/);
  assert.throws(v("2026-02-30"), /Nieprawidłowa data/);
  assert.throws(v("22.12.2026"), /Nieprawidłowa data/);
  assert.throws(v("2028-01-03"), /rok do przodu/);
  assert.doesNotThrow(v("2026-12-21")); // today in Warsaw
});

test("uses Warsaw's date, not UTC, for 'today'", () => {
  // 23:30 UTC on the 21st is already the 22nd in Warsaw
  const late = new Date("2026-12-21T23:30:00Z");
  assert.throws(() => validateBooking({ ...valid, date: "2026-12-21" }, { now: late }), /minęła/);
});

test("validates contact fields and length limits", () => {
  const v = (o) => () => validateBooking({ ...valid, ...o }, { now: NOW });
  assert.throws(v({ name: "Jo" }), /za krótkie/);
  assert.throws(v({ name: 42 }), /wymagane/);
  assert.throws(v({ email: "nope" }), /email/);
  assert.throws(v({ phone: "123" }), /telefonu/);
  assert.throws(v({ carModel: "" }), /wymagane/);
  assert.throws(v({ location: "x".repeat(201) }), /za długie/);
  assert.throws(v({ notes: "x".repeat(2001) }), /za długie/);
  assert.throws(v({ agreedToTerms: "yes" }), /regulamin/);
  assert.doesNotThrow(() =>
    validateBooking({ ...valid, sessionType: "portret", packageId: "portrait-basic", carModel: "" }, { now: NOW }),
  );
});

test("booked slots list has only dates and times, skips past and cancelled", async () => {
  const db = fakeDb();
  db.docs.set("bookings/a", { date: "2026-12-22", time: "10:00", status: "pending", name: "Jan", phone: "123" });
  db.docs.set("bookings/b", { date: "2026-12-22", time: "11:00", status: "cancelled" });
  db.docs.set("bookings/c", { date: "2026-12-01", time: "10:00", status: "confirmed" });
  db.docs.set("bookings/d", { date: "2026-12-23", time: "09:00", status: "confirmed" });
  assert.deepStrictEqual(await listBookedSlots({ db, now: NOW }), {
    "2026-12-22": ["10:00"],
    "2026-12-23": ["09:00"],
  });
});

test("server packages and times match the site", () => {
  const src = fs.readFileSync(path.join(__dirname, "../src/data/packages.js"), "utf8");
  const site = [...src.matchAll(/id:\s*'([^']+)',\s*name:\s*'([^']+)'[\s\S]*?price:\s*(\d+)/g)]
    .map(([, id, name, price]) => [id, name, Number(price)]);
  const server = Object.entries(PACKAGES).map(([id, p]) => [id, p.name, p.price]);
  assert.deepStrictEqual(site, server);

  const view = fs.readFileSync(path.join(__dirname, "../src/views/Booking.vue"), "utf8");
  const times = JSON.parse(view.match(/const availableTimes = (\[[^\]]+\])/)[1].replace(/'/g, '"'));
  assert.deepStrictEqual(times, TIMES);
});
