export const READING_SLOTS = [
  {
    value: "MORNING_FASTING",
    label: "Morning (fasting)",
    short: "Morning",
  },
  {
    value: "AFTER_BREAKFAST",
    label: "After breakfast",
    short: "Breakfast",
  },
  {
    value: "AFTER_LUNCH",
    label: "After lunch",
    short: "Lunch",
  },
  {
    value: "AFTER_DINNER",
    label: "After dinner",
    short: "Dinner",
  },
];

export function getToday() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const get = (type) => parts.find((part) => part.type === type).value;

  return `${get("year")}-${get("month")}-${get("day")}`;
}

export function formatDate(date) {
  if (!date) return "—";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function getSlotLabel(slot) {
  return READING_SLOTS.find((item) => item.value === slot)?.label || slot;
}

export function duplicateMessage(slot) {
  const label = getSlotLabel(slot);
  const article = /^[aeiou]/i.test(label) ? "an" : "a";

  return `You already have ${article} ${label} reading for this date.`;
}
