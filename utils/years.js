// A scratched year has to be a real four-digit year in a plausible range.
export const YEAR_MIN = 1900;
export const YEAR_MAX_OFFSET = 10;

export function localYear(now = new Date(), timeZone = process.env.TZ) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timeZone || undefined,
    year: 'numeric'
  }).formatToParts(now);
  return Number(parts.find((part) => part.type === 'year').value);
}

export function yearMax(now = new Date(), timeZone = process.env.TZ) {
  return localYear(now, timeZone) + YEAR_MAX_OFFSET;
}

export function isPlausibleYear(year, now = new Date(), timeZone = process.env.TZ) {
  if (!/^(0|[1-9]\d{0,3})$/.test(String(year))) return false;
  const number = Number(year);
  return number >= YEAR_MIN && number <= yearMax(now, timeZone);
}

export function yearRangeMessage(now = new Date(), timeZone = process.env.TZ) {
  return `Year must be between ${YEAR_MIN} and ${yearMax(now, timeZone)}`;
}
