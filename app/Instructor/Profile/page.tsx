"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Camera,
  Loader2,
  Pencil,
  X,
  Save,
  Mail,
  Phone,
  Cake,
  Users,
  FileText,
} from "lucide-react";
import Loading from "@/components/Loading";

interface AdditionalDetails {
  _id?: string;
  gender: string | null;
  dateOfBirth: string | null;
  about?: string | null;
  mobile: number | string | null;
}

interface ProfileData {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  accountType: "Instructor" | "Student";
  courses: unknown[];
  image: string;
  courseProgress: unknown[];
  cart: unknown[];
  // Some APIs nest this under "addtionalDetails" (note the original typo).
  addtionalDetails?: AdditionalDetails;
  additionalDetails?: AdditionalDetails;
}

interface DetailsForm {
  firstName: string;
  lastName: string;
  gender: string;
  dateOfBirth: string;
  about: string;
  mobile: string;
}

const emptyForm: DetailsForm = {
  firstName: "",
  lastName: "",
  gender: "",
  dateOfBirth: "",
  about: "",
  mobile: "",
};

export default function InstructorProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [imageFailed, setImageFailed] = useState(false);

  const [editMode, setEditMode] = useState(false);
  const [form, setForm] = useState<DetailsForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const [uploadingPicture, setUploadingPicture] = useState(false);
  const [pictureError, setPictureError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getDetails = (p: ProfileData | null) =>
    p?.addtionalDetails ?? p?.additionalDetails ?? null;

  // Auth guard + initial fetch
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

        if (!res.ok) throw new Error("Failed to load your profile.");

        const json: { data: ProfileData } = await res.json();
        setProfile(json.data);

        const details = getDetails(json.data);
        setForm({
          firstName: json.data.firstName ?? "",
          lastName: json.data.lastName ?? "",
          gender: details?.gender ?? "",
          dateOfBirth: details?.dateOfBirth
            ? details.dateOfBirth.slice(0, 10)
            : "",
          about: details?.about ?? "",
          mobile: details?.mobile != null ? String(details.mobile) : "",
        });
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setLoadError(err.message);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [router]);

  const resetFormFromProfile = () => {
    if (!profile) return;
    const details = getDetails(profile);
    setForm({
      firstName: profile.firstName ?? "",
      lastName: profile.lastName ?? "",
      gender: details?.gender ?? "",
      dateOfBirth: details?.dateOfBirth ? details.dateOfBirth.slice(0, 10) : "",
      about: details?.about ?? "",
      mobile: details?.mobile != null ? String(details.mobile) : "",
    });
  };

  const handleCancelEdit = () => {
    resetFormFromProfile();
    setSaveError("");
    setEditMode(false);
  };

  const handleSaveDetails = async () => {
    setSaveError("");
    setSaveSuccess(false);

    if (!form.firstName.trim() || !form.lastName.trim()) {
      setSaveError("First and last name can't be empty.");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${baseUrl}/profile/update/details`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          gender: form.gender || null,
          dateOfBirth: form.dateOfBirth || null,
          about: form.about,
          mobile: form.mobile,
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to update your profile.");
      }

      // Reflect the changes locally without needing a full refetch.
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              firstName: form.firstName.trim(),
              lastName: form.lastName.trim(),
              addtionalDetails: {
                ...(getDetails(prev) ?? {}),
                gender: form.gender || null,
                dateOfBirth: form.dateOfBirth || null,
                about: form.about,
                mobile: form.mobile,
              },
            }
          : prev
      );

      setSaveSuccess(true);
      setEditMode(false);
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setSaving(false);
    }
  };

  const handlePictureClick = () => fileInputRef.current?.click();

  const handlePictureChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setPictureError("");
    setUploadingPicture(true);

    // Show an instant local preview while the upload is in flight.
    const previewUrl = URL.createObjectURL(file);
    setProfile((prev) => (prev ? { ...prev, image: previewUrl } : prev));
    setImageFailed(false);

    try {
      const token = localStorage.getItem("token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;

      // NOTE: adjust the form-data field name below ("displayPicture") to
      // whatever your /Picture/update endpoint actually expects.
      const formData = new FormData();
      formData.append("displayPicture", file);

      const res = await fetch(`${baseUrl}/picture/update`, {
        method: "PUT",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to update your picture.");
      }

      const json = await res.json().catch(() => null);
      const updatedImage: string | undefined = json?.data?.image;
      if (updatedImage) {
        setProfile((prev) =>
          prev ? { ...prev, image: updatedImage } : prev
        );
      }
    } catch (err) {
      setPictureError(
        err instanceof Error ? err.message : "Failed to update your picture."
      );
    } finally {
      setUploadingPicture(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const fullName = profile ? `${profile.firstName} ${profile.lastName}` : "";
  const details = getDetails(profile);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {loading && <Loading text="Loading profile..." />}
      {/* Decorative blurred blobs for the glass effect to sit on top of */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-green-300/30 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full bg-emerald-300/30 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-green-200/40 blur-3xl" />

      {/* Minimal header */}
      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 pt-6">
        <button
          onClick={() => router.push("/Instructor")}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-green-700 transition-colors duration-200"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </button>
      </div>

      <main className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 py-6 sm:py-10">
        {loadError ? (
          <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2rem] shadow-xl p-8 text-center">
            <p className="text-red-500 font-medium">{loadError}</p>
          </div>
        ) : (
          !loading &&
          profile && (
            <div className="bg-white/60 backdrop-blur-2xl border border-white/60 rounded-[2rem] shadow-2xl shadow-green-900/5 overflow-hidden">
              {/* Banner */}
              <div className="relative h-32 sm:h-40 bg-gradient-to-r from-green-500 to-emerald-400">
                <div className="absolute -bottom-14 left-6 sm:left-10">
                  <div className="relative">
                    <div className="h-28 w-28 rounded-full ring-4 ring-white/70 overflow-hidden bg-white shadow-lg">
                      <img
                        src={
                          imageFailed || !profile?.image
                            ? `https://api.dicebear.com/5.x/initials/svg?seed=${encodeURIComponent(
                                fullName || "User"
                              )}`
                            : profile.image
                        }
                        onError={() => setImageFailed(true)}
                        alt={fullName || "Profile"}
                        className="h-full w-full object-cover"
                      />
                      {uploadingPicture && (
                        <div className="absolute inset-0 bg-white/60 flex items-center justify-center">
                          <Loader2
                            className="animate-spin text-green-600"
                            size={22}
                          />
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handlePictureClick}
                      aria-label="Change profile picture"
                      className="absolute bottom-0 right-0 bg-green-600 hover:bg-green-700 text-white rounded-full p-2 shadow-md transition-colors duration-200"
                    >
                      <Camera size={14} />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePictureChange}
                      className="hidden"
                    />
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="pt-16 sm:pt-18 px-6 sm:px-10 pb-8 sm:pb-10">
                {pictureError && (
                  <p className="text-red-500 text-sm mb-3">{pictureError}</p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
                      {fullName}
                    </h1>
                    <span className="inline-block mt-1 text-xs font-semibold text-green-700 bg-green-50 px-2.5 py-1 rounded-full">
                      {profile?.accountType}
                    </span>
                    {profile?.email && (
                      <p className="flex items-center gap-1.5 text-sm text-slate-500 mt-2">
                        <Mail size={14} />
                        {profile.email}
                      </p>
                    )}
                  </div>

                  {!editMode ? (
                    <button
                      onClick={() => setEditMode(true)}
                      className="shrink-0 flex items-center justify-center gap-2 bg-white/70 hover:bg-white border border-slate-200 text-slate-700 font-semibold text-sm py-2.5 px-5 rounded-full shadow-sm transition-colors duration-200"
                    >
                      <Pencil size={15} />
                      Edit profile
                    </button>
                  ) : (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={handleCancelEdit}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 bg-white/70 hover:bg-white border border-slate-200 text-slate-600 font-semibold text-sm py-2.5 px-4 rounded-full shadow-sm transition-colors duration-200"
                      >
                        <X size={15} />
                        Cancel
                      </button>
                      <button
                        onClick={handleSaveDetails}
                        disabled={saving}
                        className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white font-semibold text-sm py-2.5 px-5 rounded-full shadow-lg shadow-green-600/20 transition-colors duration-200"
                      >
                        {saving ? (
                          <Loader2 size={15} className="animate-spin" />
                        ) : (
                          <Save size={15} />
                        )}
                        Save
                      </button>
                    </div>
                  )}
                </div>

                {saveError && (
                  <p className="text-red-500 text-sm mt-4">{saveError}</p>
                )}
                {saveSuccess && !editMode && (
                  <p className="text-green-600 text-sm mt-4">
                    Profile updated.
                  </p>
                )}

                <div className="mt-6 sm:mt-8">
                  {!editMode ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <InfoField
                        icon={<Users size={16} />}
                        label="Gender"
                        value={details?.gender || "—"}
                      />
                      <InfoField
                        icon={<Cake size={16} />}
                        label="Date of birth"
                        value={
                          details?.dateOfBirth
                            ? details.dateOfBirth.slice(0, 10)
                            : "—"
                        }
                      />
                      <InfoField
                        icon={<Phone size={16} />}
                        label="Mobile"
                        value={
                          details?.mobile != null
                            ? String(details.mobile)
                            : "—"
                        }
                      />
                      <div className="sm:col-span-2">
                        <InfoField
                          icon={<FileText size={16} />}
                          label="About"
                          value={details?.about || "No bio added yet."}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField label="First name">
                        <input
                          value={form.firstName}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              firstName: e.target.value,
                            }))
                          }
                          className="glass-input"
                        />
                      </FormField>
                      <FormField label="Last name">
                        <input
                          value={form.lastName}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, lastName: e.target.value }))
                          }
                          className="glass-input"
                        />
                      </FormField>
                      <FormField label="Gender">
                        <select
                          value={form.gender}
                          onChange={(e) =>
                            setForm((f) => ({ ...f, gender: e.target.value }))
                          }
                          className="glass-input"
                        >
                          <option value="">Select gender</option>
                          <option value="Male">Male</option>
                          <option value="Female">Female</option>
                          <option value="Other">Other</option>
                          <option value="Prefer not to say">
                            Prefer not to say
                          </option>
                        </select>
                      </FormField>
                      <FormField label="Date of birth">
                        <input
                          type="date"
                          value={form.dateOfBirth}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              dateOfBirth: e.target.value,
                            }))
                          }
                          className="glass-input"
                        />
                      </FormField>
                      <FormField label="Mobile">
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={form.mobile}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              mobile: e.target.value.replace(/[^0-9]/g, ""),
                            }))
                          }
                          maxLength={10}
                          className="glass-input"
                        />
                      </FormField>
                      <div className="sm:col-span-2">
                        <FormField label="About">
                          <textarea
                            value={form.about}
                            onChange={(e) =>
                              setForm((f) => ({ ...f, about: e.target.value }))
                            }
                            rows={4}
                            placeholder="Tell students a little about yourself..."
                            className="glass-input resize-none"
                          />
                        </FormField>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        )}
      </main>

      <style jsx global>{`
        .glass-input {
          width: 100%;
          padding: 0.65rem 1rem;
          border-radius: 1rem;
          background: rgba(255, 255, 255, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.8);
          color: #1e293b;
          outline: none;
          transition: border-color 0.2s ease;
        }
        .glass-input:focus {
          border-color: #4ade80;
          box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.15);
        }
      `}</style>
    </div>
  );
}

function InfoField({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="bg-white/50 border border-white/60 rounded-2xl p-4">
      <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 uppercase tracking-wide">
        {icon}
        {label}
      </div>
      <p className="text-slate-800 font-medium mt-1.5 break-words">
        {value}
      </p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">
        {label}
      </label>
      {children}
    </div>
  );
}