// Lightroom preset packs sold in the shop. The ids must match the download
// links in functions/index.js (getDownloadUrl). Car packs use the
// photographer's own photos; portrait packs use stock placeholders until
// real portrait work is added.
//
// Prices here are what the cart sends to checkout. The server should look
// them up itself instead (see CHANGES.md, P0).

import { byId } from './work'
import { portraits } from './portraits'

const car = (id) => byId(id).src
const face = (i) => portraits[i].src

export const categories = {
  automotive: 'Motoryzacja',
  portrait: 'Portrety',
  universal: 'Uniwersalne',
}

export const products = [
  {
    id: 1,
    title: 'Automotive Pro',
    description: 'Pakiet 25 presetów idealnych do fotografii motoryzacyjnej. Intensywne kolory, mocne kontrasty.',
    category: 'automotive',
    price: 149,
    count: 25,
    images: [car('dsc02291'), car('dsc01750'), car('dsc02212'), car('dsc07129')],
  },
  {
    id: 2,
    title: 'Portrait Collection',
    description: 'Kompletna kolekcja 30 presetów portretowych. Od naturalnych po artystyczne.',
    category: 'portrait',
    price: 99,
    count: 30,
    images: [face(0), face(1), face(4), face(3)],
  },
  {
    id: 3,
    title: 'Complete Collection',
    description: 'Kompletna kolekcja wszystkich moich presetów. Najlepsza oferta!',
    category: 'universal',
    price: 199,
    count: 50,
    tag: 'Wszystkie presety',
    images: [car('dsc00713'), face(9), car('dsc02769'), car('dsc02624')],
  },
  {
    id: 4,
    title: 'Moody Automotive',
    description: '15 presetów z klimatycznymi, ciemnymi tonacjami dla aut.',
    category: 'automotive',
    price: 79,
    count: 15,
    images: [car('dsc02430'), car('dsc02466'), car('dsc02377'), car('dsc02624')],
  },
  {
    id: 5,
    title: 'Cinematic Pack',
    description: '20 presetów filmowych idealnych do storytelling.',
    category: 'universal',
    price: 119,
    count: 20,
    images: [car('dsc02632'), car('dsc07678'), face(6), car('dsc01148')],
  },
  {
    id: 6,
    title: 'Natural Beauty',
    description: '18 presetów z naturalnymi, ciepłymi tonacjami dla portretów.',
    category: 'portrait',
    price: 89,
    count: 18,
    images: [face(2), face(7), face(6), face(3)],
  },
].map((p) => ({ ...p, image: p.images[0] }))

// What every pack includes
export const included = [
  'Instrukcja instalacji (PDF + Video)',
  'Darmowe aktualizacje (lifetime)',
  'Kompatybilność: Lightroom Classic, CC, Mobile',
  'Wsparcie techniczne',
]
