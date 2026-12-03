const tz = "Asia/Kolkata";

export function dayNum(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", timeZone: tz }).format(new Date(iso));
}
export function monthShort(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { month: "short", year: "numeric", timeZone: tz }).format(new Date(iso));
}
export function fullDate(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(new Date(iso));
}
export function time(iso: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: tz }).format(new Date(iso));
}
export function cap(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
