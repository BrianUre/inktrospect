const DAY_FORMAT = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const TIME_FORMAT = new Intl.DateTimeFormat("en", {
  hour: "numeric",
  minute: "2-digit",
});

/** "Sunday, November 23, 2026". */
function formatEntryDay(isoDate: string): string {
  return DAY_FORMAT.format(new Date(isoDate));
}

/** "4:05 PM". */
function formatEntryTime(isoDate: string): string {
  return TIME_FORMAT.format(new Date(isoDate));
}

export { formatEntryDay, formatEntryTime };
