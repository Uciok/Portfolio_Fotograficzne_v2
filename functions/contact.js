// Contact form messages: validated here, then stored in `messages`, which
// the browser can no longer write to (firestore.rules).

const SUBJECTS = ["general", "motoryzacja", "portret", "inne"];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(\+48[\s-]?)?\d{3}[\s-]?\d{3}[\s-]?\d{3}$/;

class MessageError extends Error {
  constructor(message) {
    super(message);
    this.code = "invalid-argument";
  }
}

const str = (v) => (typeof v === "string" ? v.trim() : "");

const validateMessage = (input) => {
  const d = input || {};
  const name = str(d.name);
  const email = str(d.email);
  const phone = str(d.phone);
  const message = str(d.message);

  if (name.length < 3 || name.length > 100) throw new MessageError("Podaj pełne imię i nazwisko");
  if (email.length > 254 || !EMAIL_RE.test(email)) throw new MessageError("Podaj poprawny adres email");
  if (phone && (phone.length > 30 || !PHONE_RE.test(phone))) throw new MessageError("Podaj poprawny numer telefonu");
  if (!SUBJECTS.includes(d.subject)) throw new MessageError("Wybierz temat wiadomości");
  if (message.length < 10) throw new MessageError("Wiadomość powinna mieć co najmniej 10 znaków");
  if (message.length > 5000) throw new MessageError("Wiadomość jest za długa");

  return { name, email, phone: phone || null, subject: d.subject, message, read: false };
};

module.exports = { validateMessage, MessageError, SUBJECTS };
