"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X, UserPlus, Loader2, Eye, EyeOff, GraduationCap, Presentation } from "lucide-react";

interface SignupDetailsModalProps {
  email: string;
  onClose: () => void;
  onBack?: () => void;
}

type AccountType = "Student" | "Instructor";

interface SignupPayload {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  password: string;
  confirmPassword: string;
  accountType: AccountType;
  otp: string;
}

const MOBILE_REGEX = /^[0-9]{10}$/;
const OTP_REGEX = /^[0-9]{4,8}$/;

type FormErrors = Partial<Record<keyof SignupPayload, string>>;

export default function SignupDetailsModal({
  email,
  onClose,
  onBack,
}: SignupDetailsModalProps) {
  const router = useRouter();

  const [form, setForm] = useState<SignupPayload>({
    firstName: "",
    lastName: "",
    mobileNumber: "",
    email,
    password: "",
    confirmPassword: "",
    accountType: "Student",
    otp: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const firstFieldRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setVisible(true));
    const focusTimer = setTimeout(() => firstFieldRef.current?.focus(), 150);
    return () => {
      document.body.style.overflow = "";
      cancelAnimationFrame(raf);
      clearTimeout(focusTimer);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const updateField = <K extends keyof SignupPayload>(
    key: K,
    value: SignupPayload[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    if (submitError) setSubmitError("");
  };

  const validate = (): boolean => {
    const next: FormErrors = {};

    if (!form.firstName.trim()) next.firstName = "First name is required";
    if (!form.lastName.trim()) next.lastName = "Last name is required";

    if (!form.mobileNumber.trim()) {
      next.mobileNumber = "Mobile number is required";
    } else if (!MOBILE_REGEX.test(form.mobileNumber.trim())) {
      next.mobileNumber = "Enter a valid 10-digit mobile number";
    }

    if (!form.password) {
      next.password = "Password is required";
    } else if (form.password.length < 8) {
      next.password = "Password must be at least 8 characters";
    }

    if (!form.confirmPassword) {
      next.confirmPassword = "Please confirm your password";
    } else if (form.confirmPassword !== form.password) {
      next.confirmPassword = "Passwords do not match";
    }

    if (!form.otp.trim()) {
      next.otp = "Enter the OTP sent to your email";
    } else if (!OTP_REGEX.test(form.otp.trim())) {
      next.otp = "Enter a valid OTP";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    setSubmitError("");
    setLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${baseUrl}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          mobileNumber: form.mobileNumber.trim(),
          email: form.email.trim(),
          otp: form.otp.trim(),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.message || "Something went wrong. Please try again."
        );
      }

      // Registration succeeded — send the user to the right dashboard.
      onClose();
      if (form.accountType === "Student") {
        router.push("/Student");
      } else {
        router.push("/Instructor");
      }
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : "Failed to create account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleSubmit();
  };

  if (!mounted) return null;

  const inputClass = (hasError?: string) =>
    `w-full px-4 py-3 rounded-2xl border text-slate-800 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:ring-2 focus:ring-green-500/30 disabled:bg-slate-50 disabled:text-slate-400 ${
      hasError
        ? "border-red-300 focus:border-red-400"
        : "border-slate-200 focus:border-green-400"
    }`;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center px-4 py-6 sm:py-10 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-details-modal-title"
    >
      {/* Backdrop */}
      <div
        className={`fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300 ${
          visible ? "opacity-100" : "opacity-0"
        }`}
        onClick={onClose}
      />

      {/* Card */}
      <div
        className={`relative w-full max-w-sm sm:max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 my-auto max-h-[90vh] overflow-y-auto transition-all duration-300 ease-out ${
          visible
            ? "opacity-100 scale-100 translate-y-0"
            : "opacity-0 scale-95 translate-y-4"
        }`}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 text-slate-400 hover:text-slate-600 transition-colors duration-200 p-1 rounded-full hover:bg-slate-50"
        >
          <X size={22} />
        </button>

        <div className="flex flex-col items-center text-center mb-6 sm:mb-8">
          <div className="bg-green-50 text-green-600 rounded-2xl p-3 mb-4">
            <UserPlus size={26} />
          </div>
          <h2
            id="signup-details-modal-title"
            className="text-xl sm:text-2xl font-bold text-slate-900"
          >
            Complete your profile
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-sm">
            Enter the code we sent to{" "}
            <span className="font-medium text-slate-700">{email}</span> and
            fill in your details.
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {/* Account type */}
          <div>
            <span className="block text-sm font-medium text-slate-700 mb-2">
              I am a
            </span>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateField("accountType", "Student")}
                className={`flex items-center justify-center gap-2 rounded-2xl border py-3 font-semibold transition-colors duration-200 ${
                  form.accountType === "Student"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                <GraduationCap size={18} />
                Student
              </button>
              <button
                type="button"
                onClick={() => updateField("accountType", "Instructor")}
                className={`flex items-center justify-center gap-2 rounded-2xl border py-3 font-semibold transition-colors duration-200 ${
                  form.accountType === "Instructor"
                    ? "border-green-500 bg-green-50 text-green-700"
                    : "border-slate-200 text-slate-500 hover:border-slate-300"
                }`}
              >
                <Presentation size={18} />
                Instructor
              </button>
            </div>
          </div>

          {/* Name row */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="firstName" className="sr-only">
                First name
              </label>
              <input
                ref={firstFieldRef}
                id="firstName"
                type="text"
                autoComplete="given-name"
                placeholder="First name"
                value={form.firstName}
                onChange={(e) => updateField("firstName", e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                className={inputClass(errors.firstName)}
              />
              {errors.firstName && (
                <p className="text-red-500 text-xs mt-1 px-1">
                  {errors.firstName}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="lastName" className="sr-only">
                Last name
              </label>
              <input
                id="lastName"
                type="text"
                autoComplete="family-name"
                placeholder="Last name"
                value={form.lastName}
                onChange={(e) => updateField("lastName", e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                className={inputClass(errors.lastName)}
              />
              {errors.lastName && (
                <p className="text-red-500 text-xs mt-1 px-1">
                  {errors.lastName}
                </p>
              )}
            </div>
          </div>

          {/* Email (read-only, carried over from step 1) */}
          <div>
            <label htmlFor="signup-details-email" className="sr-only">
              Email address
            </label>
            <input
              id="signup-details-email"
              type="email"
              value={form.email}
              disabled
              className={inputClass()}
            />
          </div>

          {/* Mobile number */}
          <div>
            <label htmlFor="mobileNumber" className="sr-only">
              Mobile number
            </label>
            <input
              id="mobileNumber"
              type="tel"
              inputMode="numeric"
              autoComplete="tel"
              placeholder="Mobile number"
              value={form.mobileNumber}
              onChange={(e) =>
                updateField(
                  "mobileNumber",
                  e.target.value.replace(/[^0-9]/g, "")
                )
              }
              onKeyDown={handleKeyDown}
              disabled={loading}
              maxLength={10}
              className={inputClass(errors.mobileNumber)}
            />
            {errors.mobileNumber && (
              <p className="text-red-500 text-xs mt-1 px-1">
                {errors.mobileNumber}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => updateField("password", e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
                className={`${inputClass(errors.password)} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-xs mt-1 px-1">
                {errors.password}
              </p>
            )}
          </div>

          {/* Confirm password */}
          <div>
            <label htmlFor="confirmPassword" className="sr-only">
              Confirm password
            </label>
            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Confirm password"
                value={form.confirmPassword}
                onChange={(e) =>
                  updateField("confirmPassword", e.target.value)
                }
                onKeyDown={handleKeyDown}
                disabled={loading}
                className={`${inputClass(errors.confirmPassword)} pr-11`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1 px-1">
                {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* OTP */}
          <div>
            <label htmlFor="otp" className="sr-only">
              OTP
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              placeholder="Enter OTP"
              value={form.otp}
              onChange={(e) =>
                updateField("otp", e.target.value.replace(/[^0-9]/g, ""))
              }
              onKeyDown={handleKeyDown}
              disabled={loading}
              maxLength={8}
              className={inputClass(errors.otp)}
            />
            {errors.otp && (
              <p className="text-red-500 text-xs mt-1 px-1">{errors.otp}</p>
            )}
          </div>

          {submitError && (
            <p className="text-red-500 text-sm px-1">{submitError}</p>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="mt-1 w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 sm:py-3.5 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              disabled={loading}
              className="text-center text-sm text-slate-400 hover:text-slate-600 transition-colors duration-200"
            >
              Wrong email? Go back
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}