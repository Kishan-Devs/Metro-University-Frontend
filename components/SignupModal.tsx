"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X, Mail, Loader2, CheckCircle2 } from "lucide-react";
import SignupDetailsModal from "./SignupDetailsModal";

interface SignupModalProps {
  onClose: () => void;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupModal({ onClose }: SignupModalProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Only render the portal after mount (document isn't available during SSR)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Runs once per mount: lock scroll, focus input, animate in.
  // The parent conditionally mounts this component, so every "open"
  // is a fresh mount — no need to manually reset state here.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setVisible(true));
    const focusTimer = setTimeout(() => inputRef.current?.focus(), 150);
    return () => {
      document.body.style.overflow = "";
      cancelAnimationFrame(raf);
      clearTimeout(focusTimer);
    };
  }, []);

  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleGetOtp = async () => {
    const trimmed = email.trim();

    if (!trimmed) {
      setError("Please enter your email address");
      return;
    }
    if (!EMAIL_REGEX.test(trimmed)) {
      setError("Please enter a valid email address");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${baseUrl}/auth/sendotp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(
          data?.message || "Something went wrong. Please try again."
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleGetOtp();
  };

  // Once the OTP has been sent, hand off to the signup-details modal.
  // Returning to this step (e.g. "wrong email") just resets success/showDetails.
  if (showDetails) {
    return (
      <SignupDetailsModal
        email={email.trim()}
        onClose={onClose}
        onBack={() => {
          setShowDetails(false);
          setSuccess(false);
        }}
      />
    );
  }

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center px-4 py-6 sm:py-10 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="signup-modal-title"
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
        className={`relative w-full max-w-sm sm:max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 p-6 sm:p-8 my-auto max-h-[90vh] overflow-y-auto transition-all duration-300 ease-out ${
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
            <Mail size={26} />
          </div>
          <h2
            id="signup-modal-title"
            className="text-xl sm:text-2xl font-bold text-slate-900"
          >
            Create your account
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xs">
            Enter your email and we&apos;ll send you a one-time code to get
            started.
          </p>
        </div>

        {success ? (
          <div className="flex flex-col items-center text-center gap-3 py-2 sm:py-4">
            <CheckCircle2 className="text-green-600" size={40} />
            <p className="text-slate-800 font-semibold">OTP sent!</p>
            <p className="text-slate-500 text-sm">
              Check{" "}
              <span className="font-medium text-slate-700">{email}</span> for
              your verification code.
            </p>

            <button
              onClick={() => setShowDetails(true)}
              className="mt-3 w-full bg-green-600 hover:bg-green-700 active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 sm:py-3.5 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30"
            >
              Continue
            </button>
          </div>
        ) : (
          <>
            <label htmlFor="signup-email" className="sr-only">
              Email address
            </label>
            <input
              ref={inputRef}
              id="signup-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              placeholder="Enter email address"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              onKeyDown={handleKeyDown}
              disabled={loading}
              className={`w-full px-4 sm:px-5 py-3 sm:py-3.5 rounded-full border text-slate-800 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:ring-2 focus:ring-green-500/30 disabled:bg-slate-50 disabled:text-slate-400 ${
                error
                  ? "border-red-300 focus:border-red-400"
                  : "border-slate-200 focus:border-green-400"
              }`}
            />

            {error && (
              <p className="text-red-500 text-sm mt-2 px-1">{error}</p>
            )}

            <button
              onClick={handleGetOtp}
              disabled={loading}
              className="mt-4 sm:mt-5 w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 sm:py-3.5 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Sending...
                </>
              ) : (
                "Get OTP"
              )}
            </button>

            <p className="text-center text-xs text-slate-400 mt-4 sm:mt-5">
              By continuing, you agree to our Terms of Service and Privacy
              Policy.
            </p>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}