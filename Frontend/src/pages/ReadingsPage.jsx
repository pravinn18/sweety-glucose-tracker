import { useState, useRef } from "react";

import {
  Pencil,
  Trash2,
  ClipboardList,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { useApiData } from "../hooks/useApiData";
import { useAuth } from "../hooks/useAuth";

import { readingService } from "../services/reading.service";
import { getErrorMessage } from "../utils/error";

import { getToday, formatDate, getSlotLabel } from "../utils/glucose";

import ReadingForm from "../components/readings/ReadingForm";

import Alert from "../components/ui/Alert";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Loader from "../components/ui/Loader";

export default function ReadingsPage() {
  const { refreshUser } = useAuth();

  const [filterDate, setFilterDate] = useState("");
  const [page, setPage] = useState(1);

  const [version, setVersion] = useState(0);
  const [formKey, setFormKey] = useState(0);

  const [editing, setEditing] = useState(null);

  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const [deletingId, setDeletingId] = useState(null);

  const formRef = useRef(null);

  const limit = 10;

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (filterDate) {
    params.set("date", filterDate);
  }

  const {
    data,
    loading,
    error: listError,
  } = useApiData(`/readings?${params}`, version);

  const readings = data?.data || [];

  const pagination = data?.pagination;

  const handleDateFilter = (event) => {
    setFilterDate(event.target.value);
    setPage(1);
  };

  const handleSaved = (reading, message) => {
    setSuccess(message || "Reading saved successfully.");
    setError("");

    setEditing(null);

    setFilterDate(reading.date);
    setPage(1);

    setFormKey((key) => key + 1);
    setVersion((v) => v + 1);
  };

  const handleEdit = (reading) => {
    setEditing(reading);
    setSuccess("");
    setError("");

    setFormKey((key) => key + 1);

    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const handleCancel = () => {
    setEditing(null);
    setFormKey((key) => key + 1);
  };

  const handleDelete = async (reading) => {
    if (deletingId) return;

    const confirmed = window.confirm(
      `Delete the ${getSlotLabel(reading.slot)} reading for ${formatDate(reading.date)}?`,
    );

    if (!confirmed) return;

    setDeletingId(reading.id);
    setError("");
    setSuccess("");

    try {
      const response = await readingService.remove(reading.id);

      setSuccess(response.message || "Reading deleted successfully.");

      if (editing?.id === reading.id) {
        handleCancel();
      }

      if (readings.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      }

      setVersion((v) => v + 1);
    } catch (error) {
      setError(getErrorMessage(error));

      if (error.response?.status === 401) {
        void refreshUser();
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Glucose readings</h2>

        <p className="mt-1 text-sm text-slate-500">
          Record and manage your blood glucose history.
        </p>
      </div>

      <Alert variant="success">{success}</Alert>
      <Alert>{error}</Alert>

      <div className="grid items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
        {/* Add or edit form */}
        <div ref={formRef} className="scroll-mt-24">
          <ReadingForm
            key={`${editing?.id || "new"}-${formKey}`}
            reading={editing}
            initialDate={filterDate || getToday()}
            version={version}
            onSaved={handleSaved}
            onCancel={handleCancel}
          />
        </div>

        {/* Reading history */}
        <section className="min-w-0 rounded-2xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="text-lg font-semibold">Reading history</h3>

              <p className="mt-1 text-xs text-slate-500">
                {pagination?.total ?? 0} recorded readings
              </p>
            </div>

            <div className="flex items-end gap-2">
              <Input
                label="Filter by date"
                type="date"
                max={getToday()}
                value={filterDate}
                onChange={handleDateFilter}
              />

              {filterDate && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setFilterDate("");
                    setPage(1);
                  }}
                >
                  Clear
                </Button>
              )}
            </div>
          </div>

          {loading && <Loader message="Loading readings..." />}

          {listError && (
            <div className="space-y-3 p-5">
              <Alert>{listError}</Alert>

              <Button
                variant="secondary"
                onClick={() => setVersion((v) => v + 1)}
              >
                Try again
              </Button>
            </div>
          )}

          {!loading && !listError && readings.length === 0 && (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="rounded-2xl bg-brand-50 p-4 text-brand-600">
                <ClipboardList size={30} />
              </div>

              <h3 className="mt-4 font-semibold">No readings found</h3>

              <p className="mt-2 text-sm text-slate-500">
                {filterDate
                  ? "There are no readings on the selected date."
                  : "Add your first reading to get started."}
              </p>
            </div>
          )}

          {!loading && !listError && readings.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs text-slate-500">
                  <tr>
                    <th className="whitespace-nowrap px-5 py-4 font-semibold">
                      Date
                    </th>

                    <th className="whitespace-nowrap px-5 py-4 font-semibold">
                      Time slot
                    </th>

                    <th className="whitespace-nowrap px-5 py-4 font-semibold">
                      Glucose
                    </th>

                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {readings.map((reading) => (
                    <tr key={reading.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                        {formatDate(reading.date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 font-medium">
                        {reading.slotLabel || getSlotLabel(reading.slot)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4">
                        <span className="font-bold">{reading.value}</span>

                        <span className="ml-1 text-xs text-slate-500">
                          mg/dl
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            title="Edit reading"
                            aria-label={`Edit ${getSlotLabel(reading.slot)} reading`}
                            onClick={() => handleEdit(reading)}
                            disabled={Boolean(deletingId)}
                            className="rounded-lg p-2 text-brand-700 hover:bg-brand-50 disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete reading"
                            aria-label={`Delete ${getSlotLabel(reading.slot)} reading`}
                            onClick={() => handleDelete(reading)}
                            disabled={Boolean(deletingId)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !listError && pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 p-5">
              <p className="text-xs text-slate-500">
                {pagination.total === 0
                  ? "0 readings"
                  : `Page ${pagination.page} of ${pagination.totalPages}`}
              </p>

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft size={16} />
                  Previous
                </Button>

                <Button
                  variant="secondary"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
