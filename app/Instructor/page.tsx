"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Menu,
  X,
  ChevronDown,
  LogOut,
  BookOpen,
  PlusCircle,
  LayoutDashboard,
  UserRound,
} from "lucide-react";
import Loading from "@/components/Loading";

interface InstructorProfile {
  _id: string;
  firstName: string;
  lastName: string;
  accountType: "Instructor" | "Student";
  courses: unknown[];
  image: string;
  courseProgress: unknown[];
  cart: unknown[];
}

const NAV_LINKS = [
  { label: "Dashboard", href: "/Instructor" },
  { label: "My Courses", href: "/Instructor/courses" },
];

export default function InstructorPage() {
  const router = useRouter();

  const [profile, setProfile] = useState<InstructorProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Auth guard + profile fetch
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/");
      return;
    }

    const controller = new AbortController();

    (async () => {
      try {
        const baseUrl = process.env.NEXT_PUBLIC_API_URL;
        const res = await fetch(`${baseUrl}/profile/user/details`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!res.ok) {
          throw new Error("Failed to load your profile.");
        }

        const json: { data: InstructorProfile } = await res.json();
        setProfile(json.data);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setProfileError(err.message);
        }
      } finally {
        setProfileLoading(false);
      }
    })();

    return () => controller.abort();
  }, [router]);

  // Close the profile dropdown on outside click
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.replace("/");
  };

  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : "";

  return (
    <div className="min-h-screen bg-white">
      {profileLoading && <Loading text="Loading..." />}
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Left: logo + mobile menu toggle + nav links */}
            <div className="flex items-center gap-6">
              <img
                src="/mu-ts.png"
                alt="Logo"
                className="h-10 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileMenuOpen((v) => !v)}
                aria-label="Toggle navigation"
                className="sm:hidden text-slate-500 hover:text-slate-700 p-1 -ml-1"
              >
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>

              <nav className="hidden sm:flex items-center gap-1">
                {NAV_LINKS.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium text-slate-600 hover:text-green-700 hover:bg-green-50 transition-colors duration-200"
                  >
                    {link.label === "Dashboard" ? (
                      <LayoutDashboard size={16} />
                    ) : (
                      <BookOpen size={16} />
                    )}
                    {link.label}
                  </a>
                ))}
              </nav>
            </div>

            {/* Right: profile */}
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setDropdownOpen((v) => !v)}
                  className="flex items-center gap-2 rounded-full hover:bg-slate-50 p-1 pr-2 transition-colors duration-200"
                >
                  {profileLoading ? (
                    <div className="h-9 w-9 rounded-full bg-slate-100" />
                  ) : (
                    <img
                      src={
                        imageFailed || !profile?.image
                          ? "https://api.dicebear.com/5.x/initials/svg?seed=User"
                          : profile.image
                      }
                      onError={() => setImageFailed(true)}
                      alt={fullName || "Profile"}
                      className="h-9 w-9 rounded-full border-2 border-green-100 object-cover"
                    />
                  )}
                  <ChevronDown
                    size={16}
                    className="hidden sm:block text-slate-400"
                  />
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 overflow-hidden">
                    <div className="px-4 py-3 border-b border-slate-100">
                      <p className="text-sm font-semibold text-slate-800 truncate">
                        {profileLoading
                          ? "Loading..."
                          : fullName || "Instructor"}
                      </p>
                      <p className="text-xs text-green-600 font-medium mt-0.5">
                        Instructor
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        router.push("/Instructor/Profile");
                      }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-green-700 transition-colors duration-200"
                    >
                      <UserRound size={16} />
                      View Profile
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-red-600 transition-colors duration-200"
                    >
                      <LogOut size={16} />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile nav links */}
          {mobileMenuOpen && (
            <nav className="sm:hidden flex flex-col gap-1 pb-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-slate-600 hover:text-green-700 hover:bg-green-50 transition-colors duration-200"
                >
                  {link.label === "Dashboard" ? (
                    <LayoutDashboard size={16} />
                  ) : (
                    <BookOpen size={16} />
                  )}
                  {link.label}
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      {/* Body */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            {profileLoading ? (
              <span className="inline-block h-8 w-56 rounded-lg" />
            ) : (
              `Welcome back${profile?.firstName ? `, ${profile.firstName}` : ""}`
            )}
          </h1>
          <p className="text-slate-500 mt-1 text-sm sm:text-base">
            Manage your courses and track your teaching progress.
          </p>
          {profileError && (
            <p className="text-red-500 text-sm mt-2">{profileError}</p>
          )}
        </div>

        {/* Create course card */}
        <div className="bg-white border border-slate-100 rounded-3xl shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="bg-green-50 text-green-600 rounded-2xl p-3 shrink-0">
              <BookOpen size={26} />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Create a new course
              </h2>
              <p className="text-slate-500 text-sm sm:text-base mt-1 max-w-md">
                Share your knowledge with students. Add lessons, videos, and
                resources in a few simple steps.
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/Instructor/courses/create")}
            className="shrink-0 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 active:scale-[0.98] transition-all duration-300 text-white font-semibold py-3 px-6 rounded-full shadow-lg shadow-green-600/20 hover:shadow-xl hover:shadow-green-600/30"
          >
            <PlusCircle size={20} />
            Create Course
          </button>
        </div>
      </main>
    </div>
  );
}