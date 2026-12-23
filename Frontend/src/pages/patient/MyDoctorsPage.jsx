import { useState } from "react";

import { Mail, ShieldCheck, Stethoscope, Trash2 } from "lucide-react";

import { useApiData } from "../../hooks/useApiData";
import { useAuth } from "../../hooks/useAuth";
import { doctorService } from "../../services/doctor.service";
import { getErrorMessage } from "../../utils/error";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Loader from "../../components/ui/Loader";
import Alert from "../../components/ui/Alert";

export default function MyDoctorsPage() {
  const { refreshUser } = useAuth();

  const [email, setEmail] = useState("");
  const [version, setVersion] = useState(0);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const doctorsQuery = useApiData(doctorService.getDoctorsPath(), version);

  const doctors = doctorsQuery.data?.data || [];

  const handleGrant = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");
    setPending(true);

    try {
      const response = await doctorService.grantAccess(
        email.trim().toLowerCase(),
      );

      setMessage(response.message);
      setEmail("");
      setVersion((previous) => previous + 1);
    } catch (err) {
      setError(getErrorMessage(err));

      if (err.response?.status === 401) {
        void refreshUser();
      }
    } finally {
      setPending(false);
    }
  };

  const handleRevoke = async (doctor) => {
    const confirmed = window.confirm(
      `Revoke report access for ${doctor.name}?`,
    );

    if (!confirmed) return;

    setError("");
    setMessage("");
    setPending(true);

    try {
      const response = await doctorService.revokeAccess(doctor.id);

      setMessage(response.message);

      setVersion((previous) => previous + 1);
    } catch (err) {
      setError(getErrorMessage(err));

      if (err.response?.status === 401) {
        void refreshUser();
      }
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">My Doctors</h2>

        <p className="mt-1 text-sm text-slate-500">
          Manage who can access your glucose reports.
        </p>
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
            <Stethoscope size={24} />
          </div>

          <div>
            <h3 className="font-semibold">Grant doctor access</h3>

            <p className="mt-1 text-sm text-slate-500">
              Enter the registered doctor's email address.
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-start gap-3 rounded-xl bg-brand-50 p-4 text-sm text-brand-800">
          <ShieldCheck size={20} className="shrink-0" />

          <p>
            Authorized doctors can view your daily and monthly reports. They
            cannot change your readings. You may revoke access at any time.
          </p>
        </div>

        <form onSubmit={handleGrant} className="mt-5 space-y-4">
          <Alert>{error}</Alert>

          {message && (
            <div
              role="status"
              className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700"
            >
              {message}
            </div>
          )}

          <Input
            label="Doctor email address"
            name="email"
            type="email"
            icon={Mail}
            value={email}
            placeholder="doctor@example.com"
            onChange={(event) => setEmail(event.target.value)}
            disabled={pending}
            required
          />

          <Button type="submit" loading={pending}>
            Grant access
          </Button>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div>
            <h3 className="text-lg font-semibold">Authorized doctors</h3>

            {!doctorsQuery.loading && !doctorsQuery.error && (
              <p className="mt-1 text-sm text-slate-500">
                {doctors.length} authorized doctor(s)
              </p>
            )}
          </div>

          <Button
            variant="secondary"
            disabled={pending}
            onClick={() => setVersion((v) => v + 1)}
          >
            Refresh
          </Button>
        </div>

        {doctorsQuery.loading && <Loader message="Loading doctors..." />}

        {doctorsQuery.error && (
          <div className="p-5">
            <Alert>{doctorsQuery.error}</Alert>
          </div>
        )}

        {!doctorsQuery.loading &&
          !doctorsQuery.error &&
          doctors.length === 0 && (
            <div className="p-10 text-center">
              <Stethoscope size={32} className="mx-auto text-slate-400" />

              <h3 className="mt-4 font-semibold">No authorized doctors</h3>

              <p className="mt-1 text-sm text-slate-500">
                Grant access when you want to share your glucose reports.
              </p>
            </div>
          )}

        <div className="divide-y divide-slate-100">
          {doctors.map((doctor) => (
            <div
              key={doctor.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                  <Stethoscope size={21} />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold">{doctor.name}</p>

                  <p className="break-all text-sm text-slate-500">
                    {doctor.email}
                  </p>

                  <span className="mt-1 inline-block text-xs font-medium text-emerald-700">
                    Read-only access
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={pending}
                onClick={() => handleRevoke(doctor)}
                className="flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              >
                <Trash2 size={16} />
                Revoke access
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
