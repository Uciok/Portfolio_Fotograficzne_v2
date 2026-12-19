// Portrait work. These are stock placeholders (Unsplash) until real portrait
// sessions are added; swap src/srcLarge for /images/portraits/... files then.

const unsplash = (photoId) => ({
  src: `https://images.unsplash.com/${photoId}?w=900&h=1200&fit=crop&auto=format&q=75`,
  srcLarge: `https://images.unsplash.com/${photoId}?w=1600&h=2133&fit=crop&auto=format&q=80`,
})

export const portraits = [
  { id: 'p-anna', ...unsplash('photo-1494790108377-be9c29b29330'), title: 'Anna', label: 'Portret w plenerze' },
  { id: 'p-kasia', ...unsplash('photo-1529626455594-4ff0802cfb7e'), title: 'Kasia', label: 'Sesja modowa' },
  { id: 'p-michal', ...unsplash('photo-1507003211169-0a1dd7228f2d'), title: 'Michał', label: 'Portret biznesowy' },
  { id: 'p-ola', ...unsplash('photo-1488426862026-3ee34a7d66df'), title: 'Ola', label: 'Naturalne światło' },
  { id: 'p-julia', ...unsplash('photo-1534528741775-53994a69daeb'), title: 'Julia', label: 'Portret studyjny' },
  { id: 'p-marcin', ...unsplash('photo-1500648767791-00dcc994a43e'), title: 'Marcin', label: 'Portret miejski' },
  { id: 'p-marta', ...unsplash('photo-1524504388940-b1c1722653e1'), title: 'Marta', label: 'Sesja kreatywna' },
  { id: 'p-aleksandra', ...unsplash('photo-1544005313-94ddf0286df2'), title: 'Aleksandra', label: 'Złota godzina' },
  { id: 'p-tomasz', ...unsplash('photo-1506794778202-cad84cf45f1d'), title: 'Tomasz', label: 'Portret biznesowy' },
  { id: 'p-natalia', ...unsplash('photo-1531123897727-8f129e1688ce'), title: 'Natalia', label: 'Sesja lifestyle' },
]
