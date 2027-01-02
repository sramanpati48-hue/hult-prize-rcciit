type Member = {
  name: string;
  role: string;
  img?: string; // e.g. '/squad/sraman.webp'
  linkedin?: string;
  quote?: string;
};

export const TEAM: Member[] = [
  { name: 'Sraman Pati', role: 'Campus Director', img: '/squad/sraman.webp' },
  { name: 'Kasturi Bhattacharya', role: 'Deputy Campus Director', img: '/squad/kasturi.webp' },
];

export const EMAIL = 'hultprizercciit@gmail.com';
export const MAILTO = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;

export type GalleryItem = {
  id: string;
  src: string;
  alt: string;
  wide?: boolean;
};

// Add your images inside /public/gallery/ and list them here.
// Row 1 takes the first half of the list, Row 2 takes the second half.
// Set `wide: true` on any photo you want to appear wider in the scrolling rows.
// Example:
// { id: 'photo-1', src: '/gallery/photo-1.jpg', alt: 'Event moment', wide: true },
export const GALLERY: GalleryItem[] = [
  { id: 'h1', src: '/gallery/H1.jpeg', alt: 'Hult Prize RCCIIT team pitching to judges' },
  { id: 'h2', src: '/gallery/H2.jpeg', alt: 'Judges listening closely during a pitch presentation' },
  { id: 'h3', src: '/gallery/H3.jpeg', alt: 'Team presenting on screen in front of the jury and audience', wide: true },
  { id: 'h4', src: '/gallery/H4.jpeg', alt: 'Hult Prize RCCIIT On Campus Program 2026 organizing team group photo', wide: true },
  { id: 'h5', src: '/gallery/H5.jpeg', alt: 'Hult Prize OnCampus Program 2026 group photo with faculty and judges', wide: true },
  { id: 'h6', src: '/gallery/H6.jpeg', alt: 'Student presenting slides during the pitch session' },
  { id: 'h7', src: '/gallery/H7.jpeg', alt: 'Student team interacting with the jury panel', wide: true },
  { id: 'h8', src: '/gallery/H8.jpeg', alt: 'Student team pitching their idea to the panel of judges', wide: true },
];
