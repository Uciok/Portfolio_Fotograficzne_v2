const { test } = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const { validateMessage, SUBJECTS } = require("./contact");

const ok = { name: "Jan Kowalski", email: "jan@x.pl", phone: "", subject: "general", message: "Dzień dobry, pytanie o sesję." };

test("valid message is trimmed and stored unread with no phone", () => {
  const m = validateMessage({ ...ok, name: "  Jan Kowalski ", extra: "dropped" });
  assert.deepStrictEqual(m, { ...ok, phone: null, read: false });
});

test("rejects bad fields", () => {
  const bad = (o) => assert.throws(() => validateMessage({ ...ok, ...o }), (e) => e.code === "invalid-argument");
  bad({ name: "Jo" });
  bad({ name: "x".repeat(101) });
  bad({ email: "nope" });
  bad({ phone: "123" });
  bad({ subject: "spam" });
  bad({ message: "short" });
  bad({ message: "x".repeat(5001) });
  bad({ name: { $gt: "" } });
  assert.throws(() => validateMessage(null));
});

test("accepts a Polish phone number", () => {
  assert.strictEqual(validateMessage({ ...ok, phone: "+48 123 456 789" }).phone, "+48 123 456 789");
});

test("subjects match the contact form", () => {
  const view = fs.readFileSync(path.join(__dirname, "../src/views/Contact.vue"), "utf8");
  const site = [...view.matchAll(/\{ value: '([^']+)', label:/g)].map((m) => m[1]);
  assert.deepStrictEqual(site, SUBJECTS);
});
