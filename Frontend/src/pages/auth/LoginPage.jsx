import { useState } from "react";

import { Link, useNavigate, useLocation } from "react-router-dom";

import { Mail, ArrowRight } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/error";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";
import PasswordInput from "../../components/auth/PasswordInput";

export default function LoginPage() {
  const { login } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!form.email.trim() || !form.password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      const user = await login({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      const defaultDestination =
        user?.role === "DOCTOR" ? "/doctor" : "/dashboard";

      const from = location.state?.from;

      const destination =
        typeof from === "string" &&
        from.startsWith("/") &&
        !from.startsWith("//") &&
        !from.includes("\\")
          ? from
          : defaultDestination;

      navigate(destination, {
        replace: true,
      });
    } catch (error) {
      setError(getErrorMessage(error, "Unable to sign in. Please try again."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      {/* Page heading */}

      <div className="mb-7 sm:mb-8">
        <h1
          className="
            text-3xl font-bold tracking-tight
            text-slate-900 sm:text-4xl
          "
        >
          Sign in
        </h1>
      </div>

      {/* Registration success message */}

      {location.state?.message && (
        <div className="mb-5">
          <Alert variant="success">{location.state.message}</Alert>
        </div>
      )}

      {/* Login form */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
        aria-busy={submitting}
      >
        {error && <Alert>{error}</Alert>}

        <Input
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          autoComplete="email"
          disabled={submitting}
          required
        />

        <PasswordInput
          label="Password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          autoComplete="current-password"
          disabled={submitting}
          required
        />

        <div className="pt-1">
          <Button type="submit" loading={submitting} className="w-full">
            {submitting ? "Signing in..." : "Sign in"}

            {!submitting && <ArrowRight size={18} />}
          </Button>
        </div>
      </form>

      {/* Registration link */}

      <div className="mt-7 border-t border-slate-100 pt-6">
        <p
          className="
            text-center text-sm leading-relaxed
            text-slate-500
          "
        >
          Don't have an account?{" "}
          <Link
            to="/register"
            className="
              font-semibold text-brand-700
              transition-colors
              hover:text-brand-900 hover:underline
            "
          >
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}
