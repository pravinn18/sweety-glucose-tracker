import { useState } from "react";

import { Link } from "react-router-dom";

import { Users, UserRound, ArrowRight, ShieldCheck } from "lucide-react";

import { useApiData } from "../../hooks/useApiData";
import { doctorService } from "../../services/doctor.service";

import Loader from "../../components/ui/Loader";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

export default function DoctorDashboardPage() {
  const [version, setVersion] = useState(0);

  const { data, loading, error } = useApiData(
    doctorService.getPatientsPath(),
    version,
  );

  const patients = data?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Doctor Dashboard</h2>

        <p className="mt-1 text-sm text-slate-500">
          Review glucose reports of your authorized patients.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Assigned patients
            </p>

            <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
              <Users size={22} />
            </div>
          </div>

          <p className="mt-4 text-3xl font-bold">
            {loading || error ? "—" : patients.length}
          </p>
        </article>

        <article className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <ShieldCheck size={24} />
            </div>

            <div>
              <h3 className="font-semibold">Authorized access</h3>

              <p className="mt-1 text-sm text-slate-500">
                Read-only patient reports
              </p>
            </div>
          </div>
        </article>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 p-5">
          <h3 className="text-lg font-semibold">My Patients</h3>

          <Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>
            Refresh
          </Button>
        </div>

        {loading && <Loader message="Loading assigned patients..." />}

        {error && (
          <div className="p-5">
            <Alert>{error}</Alert>
          </div>
        )}

        {!loading && !error && patients.length === 0 && (
          <div className="p-10 text-center">
            <Users size={36} className="mx-auto text-slate-400" />

            <h3 className="mt-4 font-semibold">No assigned patients</h3>

            <p className="mt-2 text-sm text-slate-500">
              Patients will appear here when they grant you report access.
            </p>
          </div>
        )}

        <div className="divide-y divide-slate-100">
          {patients.map((patient) => (
            <div
              key={patient.id}
              className="flex flex-wrap items-center justify-between gap-4 p-5"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-xl bg-brand-50 p-3 text-brand-700">
                  <UserRound size={22} />
                </div>

                <div className="min-w-0">
                  <p className="font-semibold">{patient.name}</p>

                  <p className="break-all text-sm text-slate-500">
                    {patient.email}
                  </p>
                </div>
              </div>

              <Link
                to={`/doctor/patients/${patient.id}/reports`}
                className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-medium text-white hover:bg-brand-700"
              >
                View reports
                <ArrowRight size={16} />
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
