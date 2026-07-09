"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Sun,
  Moon,
  ArrowLeft,
  PlusCircle,
  Users,
  BookOpen,
  ImageOff,
  ChevronDown,
  Check,
  Loader2,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";
import Loading from "@/components/Loading";

interface Category {
  _id: string;
  name: string;
  description: string;
}

type CourseStatus = "Draft" | "Published";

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
  status: CourseStatus;
  createdAt: string;
}

interface StoredUser {
  firstName?: string;
  lastName?: string;
}

interface Toast {
  id: number;
  type: "success" | "error";
  message: string;
}

const STATUS_OPTIONS: CourseStatus[] = ["Draft", "Published"];

export default function InstructorCoursesPage() {
  const router = useRouter();

  const [userName, setUserName] = useState("");
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("theme") === "dark";
  });
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem("theme", next ? "dark" : "light");
      return next;
    });
  };

  const pushToast = (type: Toast["type"], message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: number) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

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

  const handleStatusChange = async (
    courseId: string,
    status: CourseStatus
  ) => {
    const current = courses.find((c) => c._id === courseId);
    if (!current || current.status === status) return;

    setUpdatingId(courseId);
    try {
      const token = localStorage.getItem("token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;

      const res = await fetch(`${baseUrl}/course/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ courseId, status }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        throw new Error(json?.message || "Failed to update course status.");
      }

      const newStatus: CourseStatus = json?.data?.status || status;
      setCourses((prev) =>
        prev.map((c) =>
          c._id === courseId ? { ...c, status: newStatus } : c
        )
      );
      pushToast(
        "success",
        newStatus === "Published"
          ? "Course published"
          : "Course moved to draft"
      );
    } catch (err) {
      pushToast(
        "error",
        err instanceof Error ? err.message : "Failed to update status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
        {(loading || updatingId) && (
          <Loading
            text={loading ? "Loading courses..." : "Updating course status..."}
          />
        )}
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

          {error && <p className="text-red-500 text-sm mb-6">{error}</p>}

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
                    <CourseCard
                      key={course._id}
                      course={course}
                      isUpdating={updatingId === course._id}
                      onStatusChange={handleStatusChange}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </main>
      </div>

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 w-[calc(100%-2rem)] max-w-sm">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={dismissToast} />
        ))}
      </div>
    </div>
  );
}

function ToastItem({
  toast,
  onClose,
}: {
  toast: Toast;
  onClose: (id: number) => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(raf);
  }, []);

  const isSuccess = toast.type === "success";

  return (
    <div
      className={`flex items-start gap-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-100 dark:border-slate-800 shadow-xl rounded-2xl p-4 transition-all duration-300 ease-out ${
        visible
          ? "opacity-100 translate-y-0 scale-100"
          : "opacity-0 translate-y-3 scale-95"
      }`}
    >
      <div
        className={`shrink-0 rounded-full p-1.5 ${
          isSuccess
            ? "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400"
            : "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400"
        }`}
      >
        {isSuccess ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
      </div>
      <p className="text-sm text-slate-700 dark:text-slate-200 flex-1 pt-0.5">
        {toast.message}
      </p>
      <button
        onClick={() => onClose(toast.id)}
        aria-label="Dismiss"
        className="text-slate-300 hover:text-slate-500 dark:text-slate-600 dark:hover:text-slate-400 shrink-0"
      >
        <X size={16} />
      </button>
    </div>
  );
}

function CourseCard({
  course,
  isUpdating,
  onStatusChange,
}: {
  course: Course;
  isUpdating: boolean;
  onStatusChange: (courseId: string, status: CourseStatus) => void;
}) {
  const router = useRouter();
  const [imgFailed, setImgFailed] = useState(false);
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setStatusMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="group">
      <button
        type="button"
        className="w-full text-left"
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
            <div className="flex flex-wrap gap-1 mt-1">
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

      {/* Status dropdown — separate from the card's click-through link */}
      <div className="relative mt-2" ref={menuRef}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setStatusMenuOpen((v) => !v);
          }}
          disabled={isUpdating}
          className={`w-full flex items-center justify-between gap-2 text-[11px] font-semibold px-3 py-1.5 rounded-full transition-colors duration-200 disabled:opacity-70 ${
            course.status === "Published"
              ? "bg-green-600 text-white hover:bg-green-700"
              : "bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-700"
          }`}
        >
          <span className="flex items-center gap-1.5">
            {isUpdating && <Loader2 size={12} className="animate-spin" />}
            {course.status}
          </span>
          <ChevronDown
            size={13}
            className={`transition-transform duration-200 ${
              statusMenuOpen ? "rotate-180" : ""
            }`}
          />
        </button>

        {statusMenuOpen && (
          <div className="absolute left-0 right-0 mt-1.5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-lg overflow-hidden z-20">
            {STATUS_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setStatusMenuOpen(false);
                  onStatusChange(course._id, option);
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-200"
              >
                {option}
                {course.status === option && (
                  <Check size={13} className="text-green-600" />
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}