import { toDateString } from "./date.js";

export const READING_SLOTS = [
  "MORNING_FASTING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

export const SLOT_LABELS = {
  MORNING_FASTING: "Morning (fasting)",
  AFTER_BREAKFAST: "After breakfast",
  AFTER_LUNCH: "After lunch",
  AFTER_DINNER: "After dinner",
};

export const MAX_DAILY_READINGS = 4;

export const MIN_GLUCOSE_VALUE = 40;

export const MAX_GLUCOSE_VALUE = 600;

export const getDuplicateSlotMessage = (slot) => {
  const label = SLOT_LABELS[slot];

  const article = /^[aeiou]/i.test(label) ? "an" : "a";

  return `You already have ${article} ${label} reading for this date.`;
};

export const serializeReading = (reading) => {
  return {
    id: reading.id,
    date: toDateString(reading.date),
    slot: reading.slot,
    slotLabel: SLOT_LABELS[reading.slot],
    value: reading.value,
    createdAt: reading.createdAt,
    updatedAt: reading.updatedAt,
  };
};
