"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { X, Lock, Mail, Loader2, GraduationCap, UserRound } from "lucide-react";

interface LoginModalProps {
  onClose: () => void;
}

type Role = "student" | "teacher";
type AccountType = "Student" | "Instructor";

interface AdditionalDetails {
  _id: string;
  gender: string | null;
  dateOfBirth: string | null;
  mobile: number | null;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

interface LoginUser {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string | null;
  accountType: AccountType;
  addtionalDetails: AdditionalDetails;
  courses: unknown[];
  image: string;
  courseProgress: unknown[];
  cart: unknown[];
  createdAt: string;
  updatedAt: string;
  __v: number;
  token: string;
}

interface LoginResponse {
  success: boolean;
  token: string;
  user: LoginUser;
  message: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginModal({ onClose }: LoginModalProps) {
  const router = useRouter();

  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [visible, setVisible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);

  // Only render the portal after mount (document isn't available during SSR)
  useEffect(() => {
    setMounted(true);
  }, []);

  // Runs once per mount: lock scroll, focus input, animate in.
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => setVisible(true));
    const focusTimer = setTimeout(() => emailRef.current?.focus(), 150);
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

  const handleLogin = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter both email and password");
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError("Please enter a valid email address");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail, password }),
      });

      const data: LoginResponse | null = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Invalid email or password.");
      }

      // Persist the session locally.
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Route based on the account type the server assigned to this user,
      // not the role toggle the person picked in the UI.
      onClose();
      if (data.user.accountType === "Instructor") {
        router.push("/Instructor");
      } else {
        router.push("/Student");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") handleLogin();
  };

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-start sm:items-center justify-center px-4 py-6 sm:py-10 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="login-modal-title"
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
            <Lock size={26} />
          </div>
          <h2
            id="login-modal-title"
            className="text-xl sm:text-2xl font-bold text-slate-900"
          >
            Welcome back
          </h2>
          <p className="text-slate-500 text-sm sm:text-base mt-2 max-w-xs">
            Log in to continue your learning journey.
          </p>
        </div>

        {/* Role toggle */}
        {/* <div className="grid grid-cols-2 gap-2 bg-slate-100 rounded-full p-1 mb-5">
          <button
            type="button"
            onClick={() => setRole("student")}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
              role === "student"
                ? "bg-white text-green-600 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <GraduationCap size={18} />
            Student
          </button>
          <button
            type="button"
            onClick={() => setRole("teacher")}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-full text-sm font-semibold transition-all duration-200 ${
              role === "teacher"
                ? "bg-white text-green-600 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            <UserRound size={18} />
            Teacher
          </button>
        </div> */}

        <div className="space-y-3">
          <div>
            <label htmlFor="login-email" className="sr-only">
              Email address
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                ref={emailRef}
                id="login-email"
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
                className="w-full pl-11 pr-4 sm:pr-5 py-3 sm:py-3.5 rounded-full border border-slate-200 text-slate-800 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:ring-2 focus:ring-green-500/30 focus:border-green-400 disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label htmlFor="login-password" className="sr-only">
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError("");
                }}
                onKeyDown={handleKeyDown}
                disabled={loading}
                className="w-full pl-11 pr-4 sm:pr-5 py-3 sm:py-3.5 rounded-full border border-slate-200 text-slate-800 placeholder:text-slate-400 outline-none transition-colors duration-200 focus:ring-2 focus:ring-green-500/30 focus:border-green-400 disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>
        </div>

        {error && <p className="text-red-500 text-sm mt-3 px-1">{error}</p>}

        <button
          onClick={handleLogin}
          disabled={loading}
          className="mt-5 w-full bg-green-600 hover:bg-green-700 disabled:bg-green-400 disabled:cursor-not-allowed active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 sm:py-3.5 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={20} className="animate-spin" />
              Logging in...
            </>
          ) : (
            "Login"
          )}
        </button>

        <p className="text-center text-xs text-slate-400 mt-4 sm:mt-5">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>,
    document.body
  );
}