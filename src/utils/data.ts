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
