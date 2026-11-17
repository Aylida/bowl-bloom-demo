export default function StaffIcon({ name, ...props }) {
  const paths = {
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/></>,
    table: <><path d="M5 3v8m14-8v8M3 11h18v6H3zm2 6v5m14-5v5M7 7h10"/></>,
    note: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="m9 14 1-4 5-5 3 3-5 5-4 1zM8 18h8"/></>,
    notification: <><path d="M5 16V10a7 7 0 0 1 14 0v6l2 3H3zM10 22h4M12 1v2"/></>,
    leaf: <><path d="M7 17C5 8 12 4 21 3c0 10-5 15-12 14"/><path d="M6 23c2-8 5-12 11-16M7 15C1 12 2 6 6 6l4 2"/></>,
    home: <><path d="m3 10 9-7 9 7v11h-6v-7H9v7H3z"/></>,
    orders: <><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8 8h8M8 12h5M8 16h3"/></>,
    stock: <><rect x="4" y="6" width="16" height="15" rx="3"/><path d="M8 6V3h8v3M4 11h16m-10 4h4"/></>,
    reports: <><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 16v-5m4 5V7m4 9v-3"/></>,
    logout: <><path d="M10 4H4v16h6m4-13 5 5-5 5m-7-5h14"/></>,
    bell: <><path d="M3 18h18M5 18v-5a7 7 0 0 1 14 0v5M2 22h20M12 3V1"/></>,
    hourglass: <><path d="M5 3h14M5 21h14M7 3c0 5 2 6 5 9-3 3-5 4-5 9m10-18c0 5-2 6-5 9 3 3 5 4 5 9"/></>,
    check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
    box: <><path d="m12 2 9 5v10l-9 5-9-5V7zm0 10v10M3 7l9 5 9-5M8 4l9 5"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 22v-2a8 8 0 0 1 16 0v2"/></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>;
}
