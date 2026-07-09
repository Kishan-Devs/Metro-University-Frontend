"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Sun,
  Moon,
  ArrowLeft,
  Users,
  ImageOff,
  Loader2,
  Pencil,
  Trash2,
  ListChecks,
  GraduationCap,
  Tag as TagIcon,
  X,
  AlertTriangle,
} from "lucide-react";

interface AdditionalDetails {
  gender: string | null;
  dateOfBirth: string | null;
  mobile: number | string | null;
  about?: string | null;
}

interface Instructor {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  image: string;
  addtionalDetails?: AdditionalDetails;
}

interface Category {
  _id: string;
  name: string;
  description: string;
}

interface CourseDetail {
  _id: string;
  courseName: string;
  courseDescription: string;
  intructor: Instructor;
  whatYouWillLearn: string;
  price: number;
  tag: string[];
  instruction: string[];
  thumbnail: string;
  categories: Category;
  studentEnrolled: unknown[];
  status: "Draft" | "Published";
  createdAt: string;
  updatedAt: string;
}

export default function CourseDetailPage() {
  const router = useRouter();
  const params = useParams<{ courseId: string }>();
  const courseId = params.courseId;

  const [course, setCourse] = useState<CourseDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [imgFailed, setImgFailed] = useState(false);

  const [darkMode, setDarkMode] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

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

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }
    if (!courseId) return;

    const controller = new AbortController();

    (async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`${baseUrl}/course/details/${courseId}`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok) throw new Error("Failed to load this course.");

        const json: { success: boolean; data: CourseDetail } =
          await res.json();
        setCourse(json.data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [router, courseId]);

  const handleDelete = async () => {
    setDeleteError("");
    setDeleting(true);
    try {
      const token = localStorage.getItem("token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;

      // NOTE: endpoint guessed as /course/delete/:id — confirm this against
      // your actual API before relying on it.
      const res = await fetch(`${baseUrl}/course/delete/${courseId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to delete the course.");
      }

      router.push("/Instructor/courses");
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Failed to delete the course."
      );
      setDeleting(false);
    }
  };

  const instructorName = course
    ? `${course.intructor.firstName} ${course.intructor.lastName}`
    : "";

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-white dark:bg-slate-950 transition-colors duration-300">
        {/* Navbar */}
        <header className="sticky top-0 z-40 bg-white/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-100 dark:border-slate-800 transition-colors duration-300">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.push("/Instructor/courses")}
                  aria-label="Back to courses"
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

              <button
                onClick={toggleTheme}
                aria-label="Toggle dark mode"
                className="h-10 w-10 flex items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors duration-200"
              >
                {darkMode ? <Sun size={18} /> : <Moon size={18} />}
              </button>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
          {loading ? (
            <div className="flex justify-center py-24">
              <Loader2 className="animate-spin text-green-600" size={28} />
            </div>
          ) : error ? (
            <div className="text-center py-24">
              <p className="text-red-500 font-medium">{error}</p>
            </div>
          ) : course ? (
            <>
              {/* Thumbnail */}
              <div className="relative w-full aspect-video sm:aspect-[21/9] rounded-3xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                {imgFailed || !course.thumbnail ? (
                  <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
                    <ImageOff size={36} />
                  </div>
                ) : (
                  <img
                    src={course.thumbnail}
                    alt={course.courseName}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                )}
                <span
                  className={`absolute top-3 left-3 text-xs font-semibold px-3 py-1.5 rounded-full ${
                    course.status === "Published"
                      ? "bg-green-600 text-white"
                      : "bg-slate-800/80 text-white"
                  }`}
                >
                  {course.status}
                </span>
              </div>

              {/* Title + meta */}
              <div className="mt-6 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wide">
                    {course.categories?.name}
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mt-1">
                    {course.courseName}
                  </h1>
                  <div className="flex items-center gap-4 mt-2 text-sm text-slate-500 dark:text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <Users size={14} />
                      {course.studentEnrolled?.length ?? 0} enrolled
                    </span>
                    <span>
                      Updated{" "}
                      {new Date(course.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="text-2xl sm:text-3xl font-bold text-green-600 dark:text-green-400 shrink-0">
                  ₹{course.price}
                </div>
              </div>

              {/* Tags */}
              {course.tag?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {course.tag.map((t) => (
                    <span
                      key={t}
                      className="flex items-center gap-1 text-xs font-medium text-green-700 dark:text-green-300 bg-green-50 dark:bg-green-500/10 px-3 py-1.5 rounded-full"
                    >
                      <TagIcon size={12} />
                      {t}
                    </span>
                  ))}
                </div>
              )}

              {/* Instructor */}
              <div className="mt-8 flex items-center gap-4 bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 sm:p-5">
                <img
                  src={course.intructor.image}
                  alt={instructorName}
                  className="h-12 w-12 rounded-full object-cover border-2 border-white dark:border-slate-800 shadow-sm"
                />
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">
                    {instructorName}
                  </p>
                  {course.intructor.addtionalDetails?.about && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {course.intructor.addtionalDetails.about}
                    </p>
                  )}
                </div>
              </div>

              {/* Description */}
              <Section title="About this course">
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {course.courseDescription}
                </p>
              </Section>

              {/* What you'll learn */}
              <Section
                title="What you'll learn"
                icon={<GraduationCap size={18} />}
              >
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  {course.whatYouWillLearn}
                </p>
              </Section>

              {/* Requirements */}
              {course.instruction?.length > 0 && (
                <Section title="Requirements" icon={<ListChecks size={18} />}>
                  <ul className="flex flex-col gap-2">
                    {course.instruction.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-slate-600 dark:text-slate-300"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-green-500 shrink-0" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </Section>
              )}

              {/* Actions */}
              <div className="mt-10 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
                <button
                  onClick={() => setDeleteModalOpen(true)}
                  className="flex items-center justify-center gap-2 bg-white dark:bg-slate-900 border border-red-200 dark:border-red-500/30 hover:bg-red-50 dark:hover:bg-red-500/10 text-red-600 dark:text-red-400 font-semibold py-3 px-6 rounded-full transition-colors duration-200"
                >
                  <Trash2 size={17} />
                  Delete Course
                </button>
                <button
                  onClick={() =>
                    router.push(`/Instructor/courses/${courseId}/edit`)
                  }
                  className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 px-7 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30"
                >
                  <Pencil size={17} />
                  Update Course
                </button>
              </div>
            </>
          ) : null}
        </main>
      </div>

      {/* Delete confirmation modal */}
      {deleteModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
            onClick={() => !deleting && setDeleteModalOpen(false)}
          />
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 p-6 sm:p-7">
            <button
              onClick={() => setDeleteModalOpen(false)}
              disabled={deleting}
              aria-label="Close"
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col items-center text-center">
              <div className="bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-2xl p-3 mb-4">
                <AlertTriangle size={26} />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Delete this course?
              </h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
                This action can&apos;t be undone. Students will lose access
                immediately.
              </p>

              {deleteError && (
                <p className="text-red-500 text-sm mt-3">{deleteError}</p>
              )}

              <div className="flex gap-3 mt-6 w-full">
                <button
                  onClick={() => setDeleteModalOpen(false)}
                  disabled={deleting}
                  className="flex-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-semibold py-2.5 rounded-full transition-colors duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-semibold py-2.5 rounded-full transition-colors duration-200"
                >
                  {deleting && <Loader2 size={16} className="animate-spin" />}
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-8">
      <h2 className="flex items-center gap-2 text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-3">
        {icon}
        {title}
      </h2>
      {children}
    </div>
  );
}