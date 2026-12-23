const icons = {
  cpu: 'M5 5h14v14H5z M9 9h6v6H9z M9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  board: 'M4 3h16v18H4z M7 6h5v5H7z M15 6v5m2-5v5M7 15h10m-10 3h6',
  ram: 'M2 6h20v11H2z M6 10v3m4-3v3m4-3v3m4-3v3M5 17v2m4-2v2m6-2v2m4-2v2',
  gpu: 'M2 4v15m0-12h20v10H2m5 0v2h8v-2 M11 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0m8 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  ssd: 'M3 7h18v10H3z M6 10h4v4H6zm7 0h3v4h-3zM19 10v4',
  cooler: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M12 10q5-6-2-5l1 5m3 2q6 5 5-2l-5 1m-2 3q-5 6 2 5l-1-5m-3-2q-6-5-5 2l5-1',
  case: 'M5 2h14v20H5zM9 6h6M9 9h3m3 0h.1M15 16a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  psu: 'M4 3h16v18H4z M13 6l-5 7h4l-1 5 5-7h-4z',
  plus: 'M12 5v14M5 12h14',
  warning: 'M12 3 2 21h20L12 3z M12 9v5m0 3v.2',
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
