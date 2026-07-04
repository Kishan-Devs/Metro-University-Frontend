"use client";

import {
  ArrowRight,
  Star,
  Clock3,
  Users,
  BookOpen,
  Code2,
  BrainCircuit,
  Palette,
  LineChart,
} from "lucide-react";

const courses = [
  {
    title: "Full Stack Web Development",
    instructor: "John Anderson",
    rating: 4.9,
    students: "12.5k",
    lessons: 68,
    duration: "24 hrs",
    icon: Code2,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    title: "Artificial Intelligence & ML",
    instructor: "Sarah Johnson",
    rating: 4.8,
    students: "9.3k",
    lessons: 54,
    duration: "18 hrs",
    icon: BrainCircuit,
    color: "bg-teal-50 text-teal-600",
  },
  {
    title: "UI / UX Design Masterclass",
    instructor: "Emily Carter",
    rating: 4.9,
    students: "8.1k",
    lessons: 41,
    duration: "15 hrs",
    icon: Palette,
    color: "bg-lime-50 text-lime-600",
  },
  {
    title: "Business & Entrepreneurship",
    instructor: "David Smith",
    rating: 4.7,
    students: "10.2k",
    lessons: 48,
    duration: "20 hrs",
    icon: LineChart,
    color: "bg-green-50 text-green-600",
  },
];

export default function Courses() {
  return (
    <section className="relative py-24 overflow-hidden bg-white">
      {/* Background */}
      <div className="absolute inset-0 bg-white" />

      <div className="absolute -top-40 -left-32 w-[500px] h-[500px] rounded-full bg-green-100/60 blur-[120px]" />

      <div className="absolute bottom-0 right-0 w-[450px] h-[450px] rounded-full bg-emerald-100/50 blur-[130px]" />

      <div className="relative max-w-7xl mx-auto px-6">

        {/* Heading */}

        <div className="text-center max-w-3xl mx-auto mb-16">

          <span className="inline-block px-5 py-2 rounded-full bg-green-50 border border-green-200 text-green-600 text-sm font-semibold">
            🚀 Featured Courses
          </span>

          <h2 className="mt-6 text-4xl md:text-5xl font-black text-slate-900">
            Learn from Industry Experts
          </h2>

          <p className="mt-5 text-lg text-slate-600 leading-8">
            Discover premium courses designed by experienced instructors to
            help you build real-world skills and advance your career.
          </p>

        </div>

        {/* Cards */}

        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-8">

          {courses.map((course) => {
            const Icon = course.icon;

            return (
              <div
                key={course.title}
                className="group relative rounded-3xl bg-white border border-slate-200 p-7 shadow-lg transition-all duration-500 hover:-translate-y-3 hover:shadow-2xl"
              >
                <div
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center ${course.color}`}
                >
                  <Icon size={28} />
                </div>

                <h3 className="mt-6 text-xl font-bold text-slate-900">
                  {course.title}
                </h3>

                <p className="mt-2 text-slate-500">
                  by {course.instructor}
                </p>

                <div className="flex items-center gap-1 mt-4">
                  <Star
                    className="fill-yellow-400 text-yellow-400"
                    size={18}
                  />
                  <span className="font-semibold">
                    {course.rating}
                  </span>
                </div>

                <div className="mt-6 space-y-3 text-slate-600">

                  <div className="flex items-center gap-3">
                    <Clock3 size={18} />
                    {course.duration}
                  </div>

                  <div className="flex items-center gap-3">
                    <BookOpen size={18} />
                    {course.lessons} Lessons
                  </div>

                  <div className="flex items-center gap-3">
                    <Users size={18} />
                    {course.students} Students
                  </div>

                </div>

                <button className="mt-8 w-full rounded-full bg-green-600 py-3 text-white font-semibold flex items-center justify-center gap-2 transition-all duration-300 hover:bg-green-700">
                  Enroll Now
                  <ArrowRight
                    size={18}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </button>

                <div className="absolute inset-0 rounded-3xl ring-2 ring-transparent group-hover:ring-green-300 transition-all duration-500" />
              </div>
            );
          })}

        </div>

        {/* CTA */}

        <div className="mt-20 text-center">

          <button className="px-8 py-4 rounded-full border border-green-300 bg-green-50 text-green-700 font-semibold transition hover:bg-green-600 hover:text-white">
            View All Courses
          </button>

        </div>
      </div>
    </section>
  );
}