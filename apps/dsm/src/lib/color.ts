/** Color helpers for contrast checks against values the browser actually applies. */
export function toHex(input: string): string {
  const s = input.trim();
  if (s.startsWith('#')) return s.length === 4 ? '#' + [...s.slice(1)].map((c) => c + c).join('').toUpperCase() : s.slice(0, 7).toUpperCase();
  const m = s.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  if (!m) return s;
  return '#' + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('').toUpperCase();
}
function luminance(hex: string): number {
  const h = toHex(hex);
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100;
}
