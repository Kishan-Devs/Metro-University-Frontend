"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  PlayCircle,
  Code2,
  BrainCircuit,
  LineChart,
  Palette,
} from "lucide-react";
import SignupModal from "@/components/SignupModal";

const WORDS = ["Lead the Future.", "Build Real Skills.", "Grow Every Day."];

export default function Hero() {
  const [mounted, setMounted] = useState(false);
  const [wordIndex, setWordIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [signupOpen, setSignupOpen] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Typewriter effect
  useEffect(() => {
    const current = WORDS[wordIndex];
    let timeout: ReturnType<typeof setTimeout>;

    if (!deleting && charCount < current.length) {
      timeout = setTimeout(() => setCharCount((c) => c + 1), 70);
    } else if (!deleting && charCount === current.length) {
      timeout = setTimeout(() => setDeleting(true), 1400);
    } else if (deleting && charCount > 0) {
      timeout = setTimeout(() => setCharCount((c) => c - 1), 40);
    } else if (deleting && charCount === 0) {
      timeout = setTimeout(() => {
        setDeleting(false);
        setWordIndex((i) => (i + 1) % WORDS.length);
      }, 300);
    }

    return () => clearTimeout(timeout);
  }, [charCount, deleting, wordIndex]);

  const fade = () =>
    `transition-all duration-700 ease-out ${
      mounted ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
    }`;

  const categories = [
    { icon: Code2, label: "Programming", color: "text-emerald-600 bg-emerald-50" },
    { icon: BrainCircuit, label: "AI & ML", color: "text-teal-600 bg-teal-50" },
    { icon: LineChart, label: "Business", color: "text-green-600 bg-green-50" },
    { icon: Palette, label: "Design", color: "text-lime-600 bg-lime-50" },
  ];

  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-white">
      {/* Background */}
      <div className="absolute inset-0 bg-white" />
      <div className="absolute w-[400px] h-[400px] sm:w-[600px] sm:h-[600px] lg:w-[700px] lg:h-[700px] rounded-full bg-green-100/60 blur-[120px] -top-32 -left-40" />
      <div className="absolute w-[350px] h-[350px] sm:w-[500px] sm:h-[500px] lg:w-[600px] lg:h-[600px] rounded-full bg-emerald-100/60 blur-[130px] bottom-0 right-0" />

      {/* Subtle grid */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,.035)_1px,transparent_1px)] bg-[size:32px_32px] sm:bg-[size:45px_45px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 sm:py-28 lg:py-32 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left */}
          <div className="text-center lg:text-left">
            <span
              className={`inline-block bg-green-50 text-green-600 px-5 py-2 rounded-full border border-green-200 text-sm font-medium ${fade()}`}
            >
              🎓 Learn Without Limits
            </span>

            <h1
              className={`mt-6 sm:mt-8 text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-black text-slate-900 leading-[1.1] ${fade()}`}
              style={{ transitionDelay: "100ms" }}
            >
              Learn.
              <br />
              Grow.
              <br />
              <span className="text-green-600 inline-block min-h-[1.2em]">
                {WORDS[wordIndex].slice(0, charCount)}
                <span className="inline-block w-[3px] sm:w-[4px] h-[0.9em] bg-green-600 ml-1 align-middle animate-pulse" />
              </span>
            </h1>

            <p
              className={`mt-6 sm:mt-8 text-base sm:text-lg text-slate-600 leading-7 sm:leading-8 max-w-xl mx-auto lg:mx-0 ${fade()}`}
              style={{ transitionDelay: "200ms" }}
            >
              EdCU is your all-in-one learning platform offering thousands of
              expert-led courses in Programming, AI, Data Science, Business,
              Design, Marketing, Finance, and more. Learn anytime, anywhere
              and earn certificates that help you grow your career.
            </p>

            <div
              className={`mt-8 sm:mt-10 flex flex-wrap justify-center lg:justify-start gap-4 sm:gap-5 ${fade()}`}
              style={{ transitionDelay: "300ms" }}
            >
              <button
                onClick={() => setSignupOpen(true)}
                className="group bg-green-600 hover:bg-green-700 active:scale-[0.98] px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-white flex items-center gap-3 shadow-lg shadow-green-600/20 transition-all duration-300 hover:shadow-xl hover:shadow-green-600/30"
              >
                Sign Up
                <ArrowRight
                  size={20}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>

              <button className="group border border-slate-200 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full text-slate-700 flex items-center gap-3 bg-white/70 backdrop-blur-md transition-all duration-300 hover:bg-slate-50 hover:border-slate-300 hover:shadow-md active:scale-[0.98]">
                <PlayCircle className="transition-transform duration-300 group-hover:scale-110" />
                Explore Courses
              </button>
            </div>

            <div
              className={`mt-12 sm:mt-14 flex justify-center lg:justify-start gap-8 sm:gap-10 ${fade()}`}
              style={{ transitionDelay: "400ms" }}
            >
              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                  20k+
                </h2>
                <p className="text-slate-500 text-sm sm:text-base">
                  Active Learners
                </p>
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                  1,500+
                </h2>
                <p className="text-slate-500 text-sm sm:text-base">
                  Premium Courses
                </p>
              </div>

              <div>
                <h2 className="text-3xl sm:text-4xl font-bold text-slate-900">
                  500+
                </h2>
                <p className="text-slate-500 text-sm sm:text-base">
                  Expert Instructors
                </p>
              </div>
            </div>
          </div>

          {/* Right */}
          <div
            className={`relative mt-8 lg:mt-0 ${fade()}`}
            style={{ transitionDelay: "150ms" }}
          >
            <div className="rounded-[32px] sm:rounded-[40px] border border-slate-200 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 sm:p-10 shadow-2xl shadow-slate-900/10">
              <p className="text-sm font-semibold text-slate-400 uppercase tracking-wide mb-6 text-center lg:text-left">
                Explore top categories
              </p>

              <div className="grid grid-cols-2 gap-4 sm:gap-5">
                {categories.map(({ icon: Icon, label, color }, i) => (
                  <div
                    key={label}
                    className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-100 shadow-sm flex flex-col items-center lg:items-start gap-3 transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg"
                    style={{ transitionDelay: `${i * 60}ms` }}
                  >
                    <div className={`rounded-xl p-3 ${color}`}>
                      <Icon size={24} />
                    </div>
                    <p className="font-semibold text-slate-800 text-sm sm:text-base">
                      {label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 lg:left-auto lg:translate-x-0 lg:-right-6 bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xl border border-slate-100 transition-transform duration-500 hover:-translate-y-1 whitespace-nowrap">
              <h3 className="font-bold text-slate-900 text-base sm:text-lg">
                Learn Anything
              </h3>
              <p className="text-slate-500 text-sm sm:text-base">
                Apply Now for 2026
              </p>
            </div>
          </div>
        </div>
      </div>

      {signupOpen && (
        <SignupModal onClose={() => setSignupOpen(false)} />
      )}
    </section>
  );
}