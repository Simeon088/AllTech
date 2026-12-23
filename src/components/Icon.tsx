const icons = {
  history: 'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2',
  pause: 'M8 5v14M16 5v14',
  play: 'M7 4v16l13-8z',
  check: 'M4 12l5 5L20 6',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z',
  user: 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M4 21a8 6 0 0 1 16 0',
  cart: 'M2 3h3l3 13h11l2-10H6 M11 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0 M19 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  menu: 'M3 5h18M3 12h18M3 19h18',
  compare: 'M3 20h18 M6 16V9 M12 16V4 M18 16v-5',
  image: 'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  filter: 'M3 7h5m4 0h9M3 17h10m4 0h4 M8 5h4v4H8z M13 15h4v4h-4z',
  close: 'M6 6l12 12M6 18 18 6',
  previous: 'm15 6-6 6 6 6',
  zoom: 'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6 M7 10h6 M10 7v6',
  star: 'm12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1z',
  orders: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  favorites: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z',
  products: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  list: 'M5 3h14v18H5z M8 8h8 M8 12h8 M8 16h5',
  next: 'm9 6 6 6-6 6',
  logout: 'M10 3H4v18h6 M9 12h12 M16 7l5 5-5 5',
}

export type IconName = keyof typeof icons

export default function Icon({ name }: { name: IconName }) {
  return <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={icons[name]} /></svg>
}
