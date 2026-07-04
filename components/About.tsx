"use client";

import {
  GraduationCap,
  Users,
  Award,
  Globe2,
  CheckCircle2,
} from "lucide-react";

const stats = [
  {
    icon: Users,
    value: "20K+",
    label: "Active Learners",
  },
  {
    icon: GraduationCap,
    value: "1500+",
    label: "Premium Courses",
  },
  {
    icon: Award,
    value: "500+",
    label: "Expert Instructors",
  },
  {
    icon: Globe2,
    value: "40+",
    label: "Countries",
  },
];

const features = [
  "Industry-focused curriculum",
  "Learn anytime, anywhere",
  "Lifetime course access",
  "Certificates after completion",
  "Expert instructors",
  "Hands-on projects",
];

export default function About() {
  return (
    <section
      id="about"
      className="relative overflow-hidden bg-white py-24"
    >
      {/* Background */}

      <div className="absolute inset-0 bg-white" />

      <div className="absolute -left-32 top-10 h-[500px] w-[500px] rounded-full bg-green-100/60 blur-[120px]" />

      <div className="absolute right-0 bottom-0 h-[450px] w-[450px] rounded-full bg-emerald-100/60 blur-[120px]" />

      <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,.035)_1px,transparent_1px)] bg-[size:42px_42px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-6">

        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left */}

          <div>

            <span className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-5 py-2 text-sm font-semibold text-green-600">
              💚 About EdCU
            </span>

            <h2 className="mt-6 text-4xl md:text-5xl font-black text-slate-900 leading-tight">
              Education Designed
              <br />
              for the Modern Learner.
            </h2>

            <p className="mt-6 text-lg leading-8 text-slate-600">
              EdCU is an online learning platform that helps students and
              professionals gain practical, job-ready skills through
              expert-created courses.
            </p>

            <p className="mt-4 text-lg leading-8 text-slate-600">
              From Programming and Artificial Intelligence to Business,
              Marketing, Finance and Design, our mission is to make
              high-quality education accessible to everyone.
            </p>

            <div className="mt-10 grid sm:grid-cols-2 gap-4">

              {features.map((feature) => (
                <div
                  key={feature}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <CheckCircle2
                    size={20}
                    className="text-green-600"
                  />

                  <span className="font-medium text-slate-700">
                    {feature}
                  </span>
                </div>
              ))}

            </div>

          </div>

          {/* Right */}

          <div className="relative">

            <div className="rounded-[40px] border border-slate-200 bg-gradient-to-br from-green-50 via-white to-emerald-50 p-8 shadow-2xl">

              <h3 className="text-2xl font-bold text-slate-900 mb-8">
                Our Impact
              </h3>

              <div className="grid grid-cols-2 gap-6">

                {stats.map(({ icon: Icon, value, label }) => (
                  <div
                    key={label}
                    className="rounded-3xl bg-white border border-slate-100 p-6 text-center shadow-sm transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                  >
                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-green-50 text-green-600">
                      <Icon size={28} />
                    </div>

                    <h4 className="text-3xl font-black text-slate-900">
                      {value}
                    </h4>

                    <p className="mt-2 text-slate-500">
                      {label}
                    </p>
                  </div>
                ))}

              </div>

              <div className="mt-8 rounded-3xl bg-green-600 p-6 text-white">

                <h4 className="text-xl font-bold">
                  Our Mission
                </h4>

                <p className="mt-3 leading-7 text-green-50">
                  Empower learners around the world with affordable,
                  practical and career-focused education that helps
                  them succeed in today&apos;s digital economy.
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}