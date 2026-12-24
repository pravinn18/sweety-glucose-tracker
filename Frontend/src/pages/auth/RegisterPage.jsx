import { useState } from "react";

import { Link, useNavigate } from "react-router-dom";

import { Mail, UserRound, ArrowRight } from "lucide-react";

import { useAuth } from "../../hooks/useAuth";
import { getErrorMessage } from "../../utils/error";

import Input from "../../components/ui/Input";
import Button from "../../components/ui/Button";
import Alert from "../../components/ui/Alert";

import PasswordInput from "../../components/auth/PasswordInput";

export default function RegisterPage() {
  const { register, login } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Handle form changes

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setError("");
  };

  // Validate registration form

  const validateForm = () => {
    const nextErrors = {};

    if (form.name.trim().length < 2) {
      nextErrors.name = "Please enter at least 2 characters.";
    }

    if (form.name.trim().length > 100) {
      nextErrors.name = "Name cannot exceed 100 characters.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }

    if (form.password.length < 8) {
      nextErrors.password = "Password must contain at least 8 characters.";
    }

    if (new TextEncoder().encode(form.password).length > 72) {
      nextErrors.password = "Password cannot exceed 72 UTF-8 bytes.";
    }

    if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = "Passwords do not match.";
    }

    setErrors(nextErrors);

    return Object.keys(nextErrors).length === 0;
  };

  // Register user

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    if (!validateForm()) return;

    setSubmitting(true);

    const payload = {
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    };

    try {
      await register(payload);

      try {
        await login({
          email: payload.email,
          password: payload.password,
        });

        navigate("/dashboard", {
          replace: true,
        });
      } catch {
        navigate("/login", {
          replace: true,

          state: {
            message: "Account created successfully. Please sign in.",
          },
        });
      }
    } catch (error) {
      setError(getErrorMessage(error, "Unable to create your account."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="w-full min-w-0">
      {/* Page heading */}

      <div
        className="
          mb-6 sm:mb-8
          [@media(max-height:750px)]:mb-5
        "
      >
        <h1
          className="
            text-3xl font-bold tracking-tight
            text-slate-900 sm:text-4xl
          "
        >
          Create account
        </h1>
      </div>

      {/* Registration form */}

      <form
        onSubmit={handleSubmit}
        noValidate
        aria-busy={submitting}
        className="
          space-y-4
          min-[1920px]:space-y-5
          [@media(max-height:750px)]:space-y-3
        "
      >
        {/* API error */}

        {error && <Alert>{error}</Alert>}

        {/* Full name */}

        <Input
          label="Full name"
          name="name"
          icon={UserRound}
          placeholder="Enter your full name"
          value={form.name}
          onChange={handleChange}
          error={errors.name}
          autoComplete="name"
          disabled={submitting}
          maxLength={100}
          required
        />

        {/* Email address */}

        <Input
          label="Email address"
          name="email"
          type="email"
          icon={Mail}
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          error={errors.email}
          autoComplete="email"
          disabled={submitting}
          required
        />

        {/* Password */}

        <div className="space-y-1.5">
          <PasswordInput
            label="Password"
            name="password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            error={errors.password}
            autoComplete="new-password"
            disabled={submitting}
            required
          />

          {!errors.password && (
            <p className="text-xs text-slate-500">Use at least 8 characters.</p>
          )}
        </div>

        {/* Confirm password */}

        <PasswordInput
          label="Confirm password"
          name="confirmPassword"
          placeholder="Confirm your password"
          value={form.confirmPassword}
          onChange={handleChange}
          error={errors.confirmPassword}
          autoComplete="new-password"
          disabled={submitting}
          required
        />

        {/* Submit button */}

        <div className="pt-1">
          <Button type="submit" loading={submitting} className="w-full">
            {submitting ? "Creating account..." : "Create account"}

            {!submitting && <ArrowRight size={18} />}
          </Button>
        </div>
      </form>

      {/* Login link */}

      <div
        className="
          mt-6 border-t border-slate-100 pt-5
          sm:mt-7 sm:pt-6
          [@media(max-height:750px)]:mt-5
          [@media(max-height:750px)]:pt-4
        "
      >
        <p
          className="
            text-center text-sm
            leading-relaxed text-slate-500
          "
        >
          Already have an account?{" "}
          <Link
            to="/login"
            className="
              font-semibold text-brand-700
              transition-colors
              hover:text-brand-900
              hover:underline
            "
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
