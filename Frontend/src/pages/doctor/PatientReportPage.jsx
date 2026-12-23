import { useState } from "react";

import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { useApiData } from "../../hooks/useApiData";
import { doctorService } from "../../services/doctor.service";

import ReportsPage from "../ReportsPage";

import Loader from "../../components/ui/Loader";
import Alert from "../../components/ui/Alert";
import Button from "../../components/ui/Button";

export default function PatientReportPage() {
  const { patientId } = useParams();

  const [version, setVersion] = useState(0);

  const { data, loading, error } = useApiData(
    doctorService.getPatientsPath(),
    version,
  );

  const patients = data?.data || [];

  const patient = patients.find((item) => item.id === patientId);

  return (
    <div className="space-y-6">
      <Link
        to="/doctor"
        className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"
      >
        <ArrowLeft size={17} />
        Back to my patients
      </Link>

      {loading && <Loader message="Checking patient access..." />}

      {error && (
        <div className="space-y-3">
          <Alert>{error}</Alert>

          <Button variant="secondary" onClick={() => setVersion((v) => v + 1)}>
            Try again
          </Button>
        </div>
      )}

      {!loading && !error && !patient && (
        <section className="rounded-2xl border border-slate-200 bg-white p-8">
          <Alert>You do not have access to this patient's reports.</Alert>
        </section>
      )}

      {!loading && !error && patient && (
        <>
          <div className="flex items-center gap-3 rounded-xl bg-brand-50 p-4 text-sm text-brand-800">
            <ShieldCheck size={20} className="shrink-0" />

            <p>Authorized read-only access to {patient.name}.</p>
          </div>

          <ReportsPage
            key={patient.id}
            patientId={patient.id}
            patientName={patient.name}
          />
        </>
      )}
    </div>
  );
}
