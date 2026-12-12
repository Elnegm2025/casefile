export function utcDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}
