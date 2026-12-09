const paths = {
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z',
  news: 'M4 4h16v16H4z M7 8h10 M7 12h4 M7 16h10 M14 11h3v3h-3z',
  economy: 'M3 17 9 11l4 3 8-10 M15 4h6v6 M3 21h18',
  weather: 'M8 16a5 5 0 1 1 9-4 4 4 0 1 1 0 8H8a2 2 0 0 1 0-4 M6 3v2 M2 8h2 M17 4l-2 2',
  festivals: 'M4 6h16v15H4z M4 10h16 M8 3v5 M16 3v5 M8 14h2 M14 14h2',
  education: 'm2 8 10-5 10 5-10 5z M6 10v7q6 5 12 0v-7 M22 8v8',
  sun: 'M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2 M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
  moon: 'M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11',
  settings: 'M9 3h6l1 4 4 1v6l-4 2-1 4H9l-1-4-4-2V8l4-1z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  info: 'M12 11v6 M12 7h.01 M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  arrow: 'M4 12h16 M14 6l6 6-6 6',
};
export default function Icon({ name, size = 18 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] || paths.info} /></svg>;
}
