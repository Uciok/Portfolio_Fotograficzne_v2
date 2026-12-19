// Automotive work. Exposure values come from each file's EXIF (Sony A7 III, FE 28 mm F2).
// Car names and session labels are placeholders until the real details are filled in.

const img = (id) => ({
  src: `/images/work/${id}-1200.webp`,
  srcLarge: `/images/work/${id}-2400.webp`,
})

export const camera = 'Sony A7 III, FE 28 mm F2'

export const work = [
  { id: 'dsc02291', ...img('dsc02291'), title: 'Porsche RWB', label: 'Sesja plenerowa', shutter: '1/320', aperture: 'f/2.0', iso: 500, night: false, orientation: 'landscape' },
  { id: 'dsc01750', ...img('dsc01750'), title: 'BMW 3.0 CSi', label: 'Sesja klasyka', shutter: '1/320', aperture: 'f/2.2', iso: 100, night: false, orientation: 'landscape' },
  { id: 'dsc07678', ...img('dsc07678'), title: 'Mazda RX-8', label: 'Sesja w świetle', shutter: '1/250', aperture: 'f/2.0', iso: 100, night: false, orientation: 'landscape' },
  { id: 'dsc01148', ...img('dsc01148'), title: 'Audi S3', label: 'Sesja plenerowa', shutter: '1/160', aperture: 'f/2.0', iso: 500, night: false, orientation: 'landscape' },
  { id: 'dsc00713', ...img('dsc00713'), title: 'Peugeot 408', label: 'Sesja miejska', shutter: '1/160', aperture: 'f/2.5', iso: 1000, night: false, orientation: 'portrait' },
  { id: 'dsc07129', ...img('dsc07129'), title: 'Mazda CX-60', label: 'Sesja na parkingu', shutter: '1/400', aperture: 'f/5.0', iso: 100, night: false, orientation: 'landscape' },
  { id: 'dsc02212', ...img('dsc02212'), title: 'Porsche 911 Gulf', label: 'Sesja nad wodą', shutter: '1/160', aperture: 'f/2.0', iso: 250, night: false, orientation: 'landscape' },
  { id: 'dsc02769', ...img('dsc02769'), title: 'Zlot przy pałacu', label: 'Reportaż', shutter: '1/400', aperture: 'f/2.0', iso: 1600, night: false, orientation: 'landscape' },
  { id: 'dsc02430', ...img('dsc02430'), title: 'Ford Mustang', label: 'Sesja nocna', shutter: '1/5 s', aperture: 'f/2.0', iso: 1600, night: true, orientation: 'landscape' },
  { id: 'dsc02624', ...img('dsc02624'), title: 'Toyota Supra', label: 'Sesja nocna', shutter: '1/60', aperture: 'f/2.2', iso: 1600, night: true, orientation: 'landscape' },
  { id: 'dsc02632', ...img('dsc02632'), title: 'Nad jeziorem', label: 'Sesja o zmroku', shutter: '1/200', aperture: 'f/2.2', iso: 1600, night: true, orientation: 'landscape' },
  { id: 'dsc02466', ...img('dsc02466'), title: 'Światła stopu', label: 'Długie naświetlanie', shutter: '1/8 s', aperture: 'f/4.5', iso: 100, night: true, orientation: 'landscape' },
  { id: 'dsc02377', ...img('dsc02377'), title: 'Smugi światła', label: 'Długie naświetlanie', shutter: '1/5 s', aperture: 'f/2.0', iso: 1000, night: true, orientation: 'landscape' },
]

export const byId = (id) => work.find((w) => w.id === id)
