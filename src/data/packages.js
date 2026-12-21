// Session packages: the single source for prices and what each package
// includes. Home shows `highlights`, the Cennik page shows `features`
// (ok: false = not included) and the comparison rows.
// Bookings are priced on the server from functions/booking.js; keep ids,
// names and prices in step with it (functions/booking.test.js checks).

export const packages = {
  moto: [
    {
      id: 'moto-basic',
      name: 'Basic',
      tag: '1 godzina',
      price: 499,
      summary: '15 zdjęć, 1 lokalizacja',
      highlights: ['15 zdjęć po obróbce', '1 lokalizacja', 'Gotowe w 14 dni'],
      features: [
        { text: 'Sesja do 1 godziny' },
        { text: '15 zdjęć po obróbce' },
        { text: '1 lokalizacja' },
        { text: 'Wideo', ok: false },
      ],
    },
    {
      id: 'moto-standard',
      name: 'Standard',
      tag: 'Najczęściej wybierany',
      price: 799,
      hot: true,
      summary: '25 zdjęć, 2 lokalizacje',
      highlights: ['25 zdjęć po obróbce', '2 lokalizacje', 'Wideo 10–15 s do rolek'],
      features: [
        { text: 'Sesja do 2 godzin' },
        { text: '25 zdjęć po obróbce' },
        { text: '2 lokalizacje' },
        { text: 'Wideo 10–15 s (Reels/TikTok)' },
      ],
    },
    {
      id: 'moto-premium',
      name: 'Premium',
      tag: 'Do 4 godzin',
      price: 1299,
      summary: '40 zdjęć, 3+ lokalizacje',
      highlights: ['40 zdjęć po obróbce', '3+ lokalizacje i sesja nocna', 'Wideo 30–60 s z montażem'],
      features: [
        { text: 'Sesja do 4 godzin' },
        { text: '40 zdjęć po obróbce' },
        { text: '3+ lokalizacje' },
        { text: 'Wideo 30–60 s + montaż' },
      ],
    },
  ],
  portrait: [
    {
      id: 'portrait-basic',
      name: 'Basic',
      tag: '30 minut',
      price: 299,
      summary: '8 zdjęć, 1 stylizacja',
      features: [
        { text: 'Sesja 30 minut' },
        { text: '8 zdjęć po obróbce' },
        { text: 'Studio lub plener' },
        { text: 'Podstawowy retusz' },
        { text: 'Zmiana stylizacji', ok: false },
      ],
    },
    {
      id: 'portrait-standard',
      name: 'Standard',
      tag: 'Najczęściej wybierany',
      price: 499,
      hot: true,
      summary: '12 zdjęć, 2 stylizacje',
      features: [
        { text: 'Sesja 1 godzina' },
        { text: '12 zdjęć po obróbce' },
        { text: 'Studio lub plener' },
        { text: 'Profesjonalny retusz' },
        { text: '2 stylizacje' },
      ],
    },
    {
      id: 'portrait-premium',
      name: 'Premium',
      tag: '2 godziny',
      price: 799,
      summary: '20 zdjęć, 3+ stylizacje',
      features: [
        { text: 'Sesja 2 godziny' },
        { text: '20 zdjęć po obróbce' },
        { text: 'Studio + plener' },
        { text: 'Profesjonalny retusz + beauty' },
        { text: '3+ stylizacje + makeup artist' },
      ],
    },
  ],
}

// Rows for the comparison table: [label, basic, standard, premium]
export const comparison = {
  moto: [
    ['Liczba zdjęć', '15', '25', '40'],
    ['Czas sesji', 'do 1 h', 'do 2 h', 'do 4 h'],
    ['Lokalizacje', '1', '2', '3+'],
    ['Obróbka', 'Podstawowa', 'Zaawansowana', 'Premium + retusz'],
    ['Wideo', null, '10–15 s, rolka', '30–60 s + montaż'],
    ['Czas realizacji', '14 dni', '7–10 dni', '7 dni'],
    ['Cena', '499 zł', '799 zł', '1299 zł'],
  ],
  portrait: [
    ['Liczba zdjęć', '8', '12', '20'],
    ['Czas sesji', '30 min', '1 h', '2 h'],
    ['Miejsce', 'Studio lub plener', 'Studio lub plener', 'Studio + plener'],
    ['Retusz', 'Podstawowy', 'Profesjonalny', 'Premium + beauty'],
    ['Stylizacje', '1', '2', '3+ z MUA'],
    ['Czas realizacji', '14 dni', '7–10 dni', '7 dni'],
    ['Cena', '299 zł', '499 zł', '799 zł'],
  ],
}
