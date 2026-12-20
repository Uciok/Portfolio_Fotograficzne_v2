# Ucio Media — Portfolio Fotograficzne

Aplikacja webowa łącząca portfolio fotografa, system rezerwacji sesji oraz sklep z produktami cyfrowymi (presety Lightroom). Projekt realizowany w ramach pracy inżynierskiej.

🔗 Repozytorium: https://github.com/Uciok/Portfolio_Fotograficzne_v2

## Funkcjonalności

**Portfolio**
- Strona główna z efektem „liquid” na nagłówkach i sekcją ostatnich sesji pobieraną z Instagrama
- Galeria prac w układzie edytorskim z podziałem na kategorie (motoryzacja, portrety) i pełnoekranową przeglądarką zdjęć
- „Najlepsze kadry”: 3 najpopularniejsze posty z Instagrama (polubienia + komentarze)
- Strona „O mnie” ze sprzętem i procesem pracy, cennik pakietów z tabelą porównawczą i FAQ

**Synchronizacja z Instagramem**
- Zaplanowana Cloud Function `syncInstagram` uruchamiana codziennie o 18:00 (Europe/Warsaw)
- Pobiera 10 najnowszych postów przez Instagram Graph API, skaluje zdjęcia do WebP (sharp) i zapisuje je w Cloud Storage
- Strona czyta gotową listę z Firestore (`public/instagram`); gdy jej brak, pokazuje lokalne zdjęcia
- Instrukcja konfiguracji: [INSTAGRAM.md](INSTAGRAM.md)

**System rezerwacji sesji**
- Pięciostopniowy kreator (typ sesji → pakiet → termin → dane → podsumowanie)
- Kalendarz z blokowaniem zajętych terminów
- Możliwość wejścia z cennika z wybranym pakietem (`/booking?pakiet=…`)
- Walidacja formularzy z komunikatami w języku polskim, wyliczanie zaliczki (30% wartości pakietu)

**Sklep internetowy**
- Sprzedaż presetów Lightroom, koszyk zapisywany w przeglądarce (również między kartami)
- Płatności online przez Stripe Checkout (karta, BLIK, Przelewy24)
- Realizacja zamówień przez webhook i historia zakupów („Moje zakupy”)

**Konta użytkowników**
- Rejestracja, logowanie i reset hasła (Firebase Authentication)
- Panel klienta: najbliższa sesja z odliczaniem, historia rezerwacji, skróty do galerii, zakupów i profilu
- Prywatne galerie klienckie z podglądem pełnoekranowym, pobieraniem pojedynczych zdjęć i całej galerii jako ZIP
- Profil z danymi kontaktowymi i zmianą hasła
- Strony konta chronione w routerze (po odświeżeniu strony zalogowany użytkownik nie jest wylogowywany)

**Pozostałe**
- Formularz kontaktowy z zapisem wiadomości do bazy
- W pełni responsywny interfejs, obsługa klawiatury i `prefers-reduced-motion`
- Strona błędu 404

## Stack technologiczny

| Warstwa | Technologia |
|---|---|
| Frontend | Vue.js 3 (Composition API, `<script setup>`), Vue Router, Tailwind CSS |
| Backend | Firebase Cloud Functions v2 (Node.js 24) |
| Baza danych | Cloud Firestore |
| Uwierzytelnianie | Firebase Authentication |
| Pliki | Firebase Storage |
| Płatności | Stripe (Checkout + Webhooks) |
| Integracje | Instagram Graph API, sharp (przetwarzanie obrazów) |
| Build | Vite |

## Architektura płatności

1. Użytkownik dodaje produkty do koszyka i przechodzi do kasy
2. Cloud Function `createCheckoutSession` weryfikuje użytkownika i tworzy sesję Stripe Checkout
3. Po opłaceniu Stripe wysyła event `checkout.session.completed` na endpoint `stripeWebhook`
4. Webhook zapisuje zakup w kolekcji `purchases` wraz z linkiem do pobrania produktu
5. Użytkownik widzi zakup na stronie „Moje zakupy” z możliwością pobrania plików

Zakupy zapisuje wyłącznie serwer (Admin SDK).

## Bezpieczeństwo

- Klucze Stripe i token Instagrama przechowywane jako zmienne środowiskowe / sekrety Cloud Functions, nigdy w kodzie frontendu ani w repozytorium
- Hasła użytkowników zarządzane przez Firebase Authentication
- Walidacja danych formularzy po stronie klienta

## Uruchomienie lokalne

```bash
# 1. Klonowanie repozytorium
git clone https://github.com/Uciok/Portfolio_Fotograficzne_v2.git
cd Portfolio_Fotograficzne_v2

# 2. Instalacja zależności
npm install
cd functions && npm install && cd ..

# 3. Zmienne środowiskowe frontendu: plik .env w katalogu głównym
# VITE_STRIPE_PUBLISHABLE_KEY=pk_test_...

# 4. Zmienne Cloud Functions: plik functions/.env
# STRIPE_SECRET_KEY=sk_test_...
# STRIPE_WEBHOOK_SECRET=whsec_...
# FRONTEND_URL=http://localhost:5173

# 5. Start serwera deweloperskiego
npm run dev
```

Aplikacja będzie dostępna pod adresem `http://localhost:5173`.

> **Uwaga:** pliki `.env` zawierają sekrety i są wykluczone z repozytorium (`.gitignore`). Do pełnego działania wymagane jest konto Stripe (tryb testowy) oraz projekt Firebase na planie Blaze z włączonymi usługami Firestore, Authentication, Storage i Cloud Functions. Token Instagrama ustawia się jako sekret `IG_ACCESS_TOKEN` (zob. [INSTAGRAM.md](INSTAGRAM.md)).

### Deploy Cloud Functions

Funkcje wdrażaj pojedynczo, np.:

```bash
firebase deploy --only functions:syncInstagram
firebase deploy --only functions:createCheckoutSession,functions:stripeWebhook
```

Pełne `firebase deploy --only functions` usuwa z projektu funkcje, których nie ma w tym repozytorium.

### Testowanie płatności (Stripe sandbox)

| Scenariusz | Numer karty |
|---|---|
| Płatność udana | `4242 4242 4242 4242` |
| Płatność odrzucona | `4000 0000 0000 0002` |
| Wymagane 3D Secure | `4000 0025 0000 3155` |

Data ważności: dowolna przyszła, CVC: dowolne 3 cyfry.

## Struktura projektu

```
├── functions/            # Firebase Cloud Functions
│   ├── index.js          # createCheckoutSession, stripeWebhook
│   └── instagram.js      # syncInstagram (codzienna synchronizacja z Instagramem)
├── public/images/        # Zoptymalizowane zdjęcia (WebP, 1200 i 2400 px)
├── src/
│   ├── components/       # Komponenty współdzielone (Navbar, Footer, Lightbox, CartDrawer, …)
│   ├── composables/      # useAuth, useCart, useInstagramFeed, useStripe
│   ├── data/             # Pakiety, produkty i opisy zdjęć (jedno źródło cen)
│   ├── directives/       # v-reveal, v-tilt, v-parallax
│   ├── firebase/         # Konfiguracja Firebase
│   ├── router/           # Routing i ochrona stron konta
│   ├── views/            # Widoki/strony aplikacji
│   └── style.css         # Motyw „nova” (granat/fiolet, font Archivo)
├── INSTAGRAM.md          # Konfiguracja synchronizacji z Instagramem
├── firebase.json         # Konfiguracja projektu Firebase
└── vite.config.js        # Konfiguracja bundlera
```

## Kierunki rozwoju

- Wzmocnienie zabezpieczeń płatności i pobierania plików oraz reguły Firestore w repozytorium
- Płatność zaliczki za rezerwację online (infrastruktura Stripe gotowa)
- Panel administracyjny do zarządzania rezerwacjami i galeriami klienckimi
- Powiadomienia e-mail o nowych rezerwacjach i wiadomościach
- Strony „Polityka prywatności” i „Regulamin”

## Autor

Dawid — projekt realizowany w ramach pracy inżynierskiej.
