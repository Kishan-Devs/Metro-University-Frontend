"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sun,
  Moon,
  ArrowLeft,
  PlusCircle,
  Users,
  BookOpen,
  ImageOff,
} from "lucide-react";
import Loading from "@/components/Loading";

interface Category {
  _id: string;
  name: string;
  description: string;
}

interface Course {
  _id: string;
  courseName: string;
  courseDescription: string;
  price: number;
  tag: string[];
  instruction: string[];
  thumbnail: string;
  categories: Category;
  studentEnrolled: unknown[];
  status: "Draft" | "Published";
  createdAt: string;
}

interface StoredUser {
  firstName?: string;
  lastName?: string;
}

export default function InstructorCoursesPage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [darkMode, setDarkMode] = useState(false);

  // Load saved theme preference
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark") setDarkMode(true);
  }, []);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  // Auth guard + name + courses
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    try {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        const parsed: StoredUser = JSON.parse(storedUser);
        setUserName(
          [parsed.firstName, parsed.lastName].filter(Boolean).join(" ")
        );
      }
    } catch {
      // ignore malformed local data
    }

    const controller = new AbortController();

    (async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`${baseUrl}/course/instructor/my-course`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Failed to load your courses.");

        const json: { success: boolean; data: Course[] } = await res.json();
        setCourses(json.data || []);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [router]);

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
        {loading && <Loading text="Loading courses..." />}
        {/* Navbar */}
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push("/Instructor")}
                  aria-label="Back to dashboard"
                  className="text-slate-400 hover:text-green-600 dark:text-slate-500 dark:hover:text-green-400 transition-colors duration-200"
                >
                  <ArrowLeft size={20} />
                </button>
                <img
                  src="/mu-ts.png"
                  alt="Logo"
                  className="h-9 w-auto object-contain"
                />
              </div>

              {/* Right: theme toggle */}
              <div className="flex items-center gap-3">
                <button
                  onClick={() => router.push("/Instructor/courses/create")}
                  className="hidden sm:flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-4 py-2 rounded-full shadow-sm shadow-green-600/20 transition-colors duration-200"
                >
                  <PlusCircle size={16} />
                  New Course
                </button>

                <button
                  onClick={toggleTheme}
                  aria-label="Toggle dark mode"
                  className="h-10 w-10 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-200"
                >
                  {darkMode ? <Sun size={18} /> : <Moon size={18} />}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Body */}
        <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white mb-6 sm:mb-8">
            Courses by {loading ? "..." : userName || "you"}
          </h1>

          {error && (
            <p className="text-red-500 text-sm mb-6">{error}</p>
          )}

          {!loading && (
            <>
              {courses.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center py-20 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl">
                  <div className="bg-green-50 dark:bg-green-500/10 text-green-600 dark:text-green-400 rounded-2xl p-4 mb-4">
                    <BookOpen size={28} />
                  </div>
                  <p className="text-slate-700 dark:text-slate-200 font-semibold">
                    You haven&apos;t created any courses yet
                  </p>
                  <p className="text-slate-400 dark:text-slate-500 text-sm mt-1 mb-5">
                    Start sharing your knowledge with students today.
                  </p>
                  <button
                    onClick={() => router.push("/Instructor/courses/create")}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-semibold text-sm px-5 py-2.5 rounded-full shadow-sm shadow-green-600/20 transition-colors duration-200"
                  >
                    <PlusCircle size={16} />
                    Create your first course
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                  {courses.map((course) => (
                    <CourseCard key={course._id} course={course} />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  const router = useRouter();
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <button
      type="button"
      className="group text-left"
      onClick={() => router.push(`/Instructor/courses/${course._id}`)}
    >
      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800">
        {imgFailed || !course.thumbnail ? (
          <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
            <ImageOff size={28} />
          </div>
        ) : (
          <img
            src={course.thumbnail}
            alt={course.courseName}
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        )}

        <span
          className={`absolute top-2 left-2 text-[11px] font-semibold px-2 py-1 rounded-full ${
            course.status === "Published"
              ? "bg-green-600 text-white"
              : "bg-slate-800/80 text-white"
          }`}
        >
          {course.status}
        </span>
      </div>

      <div className="mt-3 flex flex-col gap-1">
        <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-2 group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-200">
          {course.courseName}
        </h3>

        <p className="text-xs text-slate-400 dark:text-slate-500">
          {course.categories?.name}
        </p>

        <div className="flex items-center justify-between mt-1">
          <span className="text-sm font-bold text-green-600 dark:text-green-400">
            ₹{course.price}
          </span>
          <span className="flex items-center gap-1 text-xs text-slate-400 dark:text-slate-500">
            <Users size={12} />
            {course.studentEnrolled?.length ?? 0}
          </span>
        </div>

        {course.tag?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-1.5">
            {course.tag.slice(0, 2).map((t) => (
              <span
                key={t}
                className="text-[11px] font-medium text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-500/10 px-2 py-0.5 rounded-full"
              >
                {t}
              </span>
            ))}
          </div>
        )}
      </div>
    </button>
  );
}