import { useState } from "react";

import { Plus, Save, CheckCircle2 } from "lucide-react";

import { readingService } from "../../services/reading.service";
import { useApiData } from "../../hooks/useApiData";
import { useAuth } from "../../hooks/useAuth";

import { getToday, READING_SLOTS, duplicateMessage } from "../../utils/glucose";

import { getErrorMessage } from "../../utils/error";

import Input from "../ui/Input";
import Button from "../ui/Button";
import Alert from "../ui/Alert";

export default function ReadingForm({
  reading = null,
  initialDate,
  version,
  onSaved,
  onCancel,
}) {
  const { refreshUser } = useAuth();

  const isEditing = Boolean(reading);

  const [form, setForm] = useState({
    date: reading?.date || initialDate || getToday(),
    slot: reading?.slot || "MORNING_FASTING",
    value: reading?.value == null ? "" : String(reading.value),
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const today = getToday();

  const availabilityPath =
    form.date && form.date <= today
      ? `/readings?date=${form.date}&limit=4`
      : null;

  const availability = useApiData(availabilityPath, version);

  const occupiedReadings = (availability.data?.data || []).filter(
    (item) => item.id !== reading?.id,
  );

  const occupiedSlots = new Set(occupiedReadings.map((item) => item.slot));

  const availabilityKnown =
    Boolean(availability.data) && !availability.loading && !availability.error;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const validateForm = () => {
    if (!form.date) {
      return "Please select a date.";
    }

    if (form.date > today) {
      return "Date cannot be in the future.";
    }

    if (!READING_SLOTS.some((item) => item.value === form.slot)) {
      return "Please select a valid reading slot.";
    }

    if (!form.value.trim()) {
      return "Please enter a glucose value.";
    }

    const value = Number(form.value);

    if (!Number.isFinite(value) || value < 40 || value > 600) {
      return "Value must be between 40 and 600 mg/dl.";
    }

    if (!Number.isInteger(value)) {
      return "Glucose value must be a whole number.";
    }

    if (availabilityKnown) {
      if (occupiedReadings.length >= 4) {
        return "You can add only 4 readings per day.";
      }

      if (occupiedSlots.has(form.slot)) {
        return duplicateMessage(form.slot);
      }
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    setError("");

    const payload = {
      date: form.date,
      slot: form.slot,
      value: Number(form.value),
    };

    try {
      const response = isEditing
        ? await readingService.update(reading.id, payload)
        : await readingService.create(payload);

      onSaved(response.data, response.message);
    } catch (error) {
      setError(getErrorMessage(error));

      if (error.response?.status === 401) {
        void refreshUser();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
          {isEditing ? <Save size={22} /> : <Plus size={22} />}
        </div>

        <div>
          <h2 className="text-lg font-semibold">
            {isEditing ? "Edit reading" : "Add glucose reading"}
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Record up to four readings per day.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
        <Alert>{error}</Alert>

        <Input
          label="Reading date"
          name="date"
          type="date"
          value={form.date}
          max={today}
          onChange={handleChange}
          disabled={submitting}
          required
        />

        <div className="space-y-1.5">
          <label
            htmlFor="reading-slot"
            className="block text-sm font-medium text-slate-700"
          >
            Time slot
          </label>

          <select
            id="reading-slot"
            name="slot"
            value={form.slot}
            onChange={handleChange}
            disabled={submitting}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20"
          >
            {READING_SLOTS.map((slot) => (
              <option key={slot.value} value={slot.value}>
                {slot.label}

                {availabilityKnown &&
                  occupiedSlots.has(slot.value) &&
                  " — Recorded"}
              </option>
            ))}
          </select>
        </div>

        <Input
          label="Glucose value (mg/dl)"
          name="value"
          type="number"
          inputMode="numeric"
          min={40}
          max={600}
          step={1}
          placeholder="Enter glucose value"
          value={form.value}
          onChange={handleChange}
          disabled={submitting}
          required
        />

        <p className="text-xs text-slate-500">
          Enter a whole number between 40 and 600 mg/dl.
        </p>

        {availability.loading && (
          <p className="text-xs text-slate-500">Checking available slots...</p>
        )}

        {availability.error && (
          <p className="text-xs text-slate-500">
            Slot availability is unavailable. The server will still validate
            your reading.
          </p>
        )}

        {availabilityKnown && (
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-3 text-xs font-semibold text-slate-600">
              Slot availability
            </p>

            <div className="grid grid-cols-2 gap-2">
              {READING_SLOTS.map((slot) => {
                const occupied = occupiedSlots.has(slot.value);

                return (
                  <div
                    key={slot.value}
                    className={`flex items-center gap-1.5 rounded-lg px-2 py-2 text-xs ${
                      occupied
                        ? "bg-brand-100 text-brand-800"
                        : "bg-white text-slate-500"
                    }`}
                  >
                    {occupied && <CheckCircle2 size={13} />}

                    {slot.short}

                    <span className="ml-auto">
                      {occupied ? "Taken" : "Free"}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <Button type="submit" loading={submitting} className="w-full">
          {submitting
            ? "Saving..."
            : isEditing
              ? "Update reading"
              : "Save reading"}
        </Button>

        {isEditing && (
          <Button
            variant="secondary"
            className="w-full"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel edit
          </Button>
        )}
      </form>
    </section>
  );
}
