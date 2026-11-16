export const fmt = (n) => `${n.toLocaleString("tr-TR")}₺`;

export const sum = (items) => items.reduce((t, x) => t + (x.price || 0), 0);
