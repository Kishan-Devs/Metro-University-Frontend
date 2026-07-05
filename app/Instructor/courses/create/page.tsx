"use client";

import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  ImageOff,
  ImagePlus,
  IndianRupee,
  Layers,
  ListChecks,
  Loader2,
  Plus,
  RefreshCw,
  Tag as TagIcon,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

// --- Reusable Components with Enhanced Styling ---

// Consistent input styling
function inputClass(hasError: boolean) {
  const base =
    "w-full px-4 py-2.5 rounded-lg border bg-white text-gray-900 placeholder:text-gray-400 outline-none transition duration-200";
  const focus = "focus:ring-2 focus:ring-green-200 focus:border-green-500";
  const error = "border-red-400 focus:border-red-500 focus:ring-red-100";
  const normal = "border-gray-300 hover:border-gray-400";
  return `${base} ${focus} ${hasError ? error : normal}`;
}

// Section component for grouping form parts
function FormSection({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="pb-8 mb-8 border-b border-gray-200/80 last:border-b-0 last:mb-0 last:pb-0">
      <div className="flex items-start gap-4 mb-6">
        <div className="bg-green-100 text-green-700 rounded-lg p-2.5 shrink-0">
          {icon}
        </div>
        <div>
          <h2 className="text-lg font-bold text-gray-900">{title}</h2>
          <p className="text-gray-500 text-sm mt-0.5">{subtitle}</p>
        </div>
      </div>
      <div className="flex flex-col gap-6 sm:pl-[56px]">{children}</div>
    </div>
  );
}

// Field component with accessibility improvements
function FormField({
  label,
  error,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  htmlFor: string;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="block text-sm font-semibold text-gray-700 mb-1.5"
      >
        {label}
      </label>
      {children}
      {error && <p className="text-red-600 text-sm mt-1.5">{error}</p>}
    </div>
  );
}

// --- Main Page Component ---

interface Category {
  _id: string;
  name: string;
  description: string;
}

type Status = "Draft" | "Published";

export default function CreateCoursePage() {
  const router = useRouter();

  // --- State Management ---
  // Auth, categories, form fields, errors, submission status etc.
  // (Logic remains largely the same as the original file)

  // Auth guard
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) router.replace("/");
  }, [router]);

  // Categories
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  const fetchCategories = async () => {
    setCategoriesLoading(true);
    setCategoriesError("");
    try {
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;
      const res = await fetch(`${baseUrl}/course/get/AllCategories`);
      if (!res.ok) throw new Error("Failed to load categories.");
      const json: { success: boolean; data: Category[] } = await res.json();
      setCategories(json.data || []);
    } catch (err) {
      setCategoriesError(
        err instanceof Error ? err.message : "Failed to load categories."
      );
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  // Form state
  const [courseName, setCourseName] = useState("");
  const [courseDescription, setCourseDescription] = useState("");
  const [whatYouWillLearn, setWhatYouWillLearn] = useState("");
  const [price, setPrice] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [status, setStatus] = useState<Status>("Draft");

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");

  const [instructions, setInstructions] = useState<string[]>([""]);

  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [dragActive, setDragActive] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const tagInputRef = useRef<HTMLInputElement>(null);
  const thumbnailInputRef = useRef<HTMLInputElement>(null);

  // --- Handlers ---
  // (Logic remains largely the same as the original file)

  const setThumbnailFile = (file: File | null) => {
    setThumbnail(file);
    setErrors((prev) => ({ ...prev, thumbnail: "" }));
    if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    setThumbnailPreview(file ? URL.createObjectURL(file) : "");
  };

  useEffect(() => {
    return () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleThumbnailInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setThumbnailFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) setThumbnailFile(file);
  };

  const addTag = () => {
    const trimmed = tagInput.trim();
    if (!trimmed) return;
    if (!tags.includes(trimmed)) setTags((prev) => [...prev, trimmed]);
    setTagInput("");
    tagInputRef.current?.focus();
  };

  const removeTag = (tag: string) =>
    setTags((prev) => prev.filter((t) => t !== tag));

  const updateInstruction = (index: number, value: string) => {
    setInstructions((prev) =>
      prev.map((item, i) => (i === index ? value : item))
    );
  };

  const addInstruction = () => setInstructions((prev) => [...prev, ""]);

  const removeInstruction = (index: number) =>
    setInstructions((prev) =>
      prev.length > 1 ? prev.filter((_, i) => i !== index) : prev
    );

  const validate = () => {
    const next: Record<string, string> = {};

    if (!courseName.trim()) next.courseName = "Course name is required";
    if (!courseDescription.trim())
      next.courseDescription = "Course description is required";
    if (!whatYouWillLearn.trim())
      next.whatYouWillLearn = "Let students know what they'll learn";

    if (!price.trim()) {
      next.price = "Price is required";
    } else if (Number.isNaN(Number(price)) || Number(price) < 0) {
      next.price = "Enter a valid price";
    }

    if (tags.length === 0) next.tags = "Add at least one tag";

    if (instructions.every((i) => !i.trim()))
      next.instructions = "Add at least one requirement";

    if (!selectedCategory) next.category = "Select a category";

    if (!thumbnail) next.thumbnail = "Add a course thumbnail";

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (submitStatus: Status) => {
    setStatus(submitStatus);
    setSubmitError("");

    if (!validate()) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem("token");
      const baseUrl = process.env.NEXT_PUBLIC_API_URL;

      const formData = new FormData();
      formData.append("courseName", courseName.trim());
      formData.append("courseDescription", courseDescription.trim());
      formData.append("whatYouWillLearn", whatYouWillLearn.trim());
      formData.append("price", String(Number(price)));
      formData.append("tag", JSON.stringify(tags));
      formData.append(
        "instruction",
        JSON.stringify(instructions.map((i) => i.trim()).filter(Boolean))
      );
      formData.append("categories", selectedCategory);
      formData.append("status", submitStatus);
      if (thumbnail) formData.append("thumbnailImage", thumbnail);

      const res = await fetch(`${baseUrl}/course/create`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.message || "Failed to create the course.");
      }

      router.push("/Instructor/courses");
    } catch (err) {
      setSubmitError(
        err instanceof Error ? err.message : "Failed to create the course."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // --- Render ---

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Redesigned Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-lg border-b border-gray-200">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 py-6 flex items-center justify-between">
          <button
            onClick={() => router.push("/Instructor")}
            className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-green-700 transition-colors"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>
          <div className="flex items-center gap-2">
            <div
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                status === "Published" ? "bg-green-500" : "bg-gray-400"
              }`}
            />
            <span className="text-sm font-medium text-gray-600">{status}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 sm:px-6 py-12 sm:py-16">
        {/* Page Title */}
        <div className="mb-10 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Create a New Course
          </h1>
          <p className="text-gray-500 mt-3 text-base max-w-2xl mx-auto">
            Fill in the details below to get started. Your course can be saved
            as a draft or published directly to students.
          </p>
        </div>

        {/* Form Container */}
        <div className="bg-white border border-gray-200/80 rounded-xl shadow-lg shadow-gray-200/40 p-6 sm:p-10">
          {/* Basic information */}
          <FormSection
            icon={<BookOpen size={18} />}
            title="Basic Information"
            subtitle="Give your course a clear name and description."
          >
            <FormField
              label="Course Name"
              error={errors.courseName}
              htmlFor="courseName"
            >
              <input
                id="courseName"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="e.g. Introduction to Web Development"
                className={inputClass(!!errors.courseName)}
              />
            </FormField>

            <FormField
              label="Course Description"
              error={errors.courseDescription}
              htmlFor="courseDescription"
            >
              <textarea
                id="courseDescription"
                value={courseDescription}
                onChange={(e) => setCourseDescription(e.target.value)}
                rows={4}
                placeholder="Describe what this course covers, who it's for, and what makes it unique."
                className={`${inputClass(!!errors.courseDescription)} resize-y`}
              />
            </FormField>
          </FormSection>

          {/* Learning outcomes */}
          <FormSection
            icon={<GraduationCap size={18} />}
            title="Learning Outcomes"
            subtitle="List the key skills and knowledge students will gain."
          >
            <FormField
              label="What students will learn"
              error={errors.whatYouWillLearn}
              htmlFor="whatYouWillLearn"
            >
              <textarea
                id="whatYouWillLearn"
                value={whatYouWillLearn}
                onChange={(e) => setWhatYouWillLearn(e.target.value)}
                rows={4}
                placeholder="e.g., By the end of this course, you will be able to build a full-stack web application..."
                className={`${inputClass(!!errors.whatYouWillLearn)} resize-y`}
              />
            </FormField>
          </FormSection>

          {/* Requirements */}
          <FormSection
            icon={<ListChecks size={18} />}
            title="Requirements"
            subtitle="What should students have or know before starting?"
          >
            <div className="flex flex-col gap-3">
              {instructions.map((instruction, index) => (
                <div key={index} className="flex items-center gap-3">
                  <span className="shrink-0 h-8 w-8 rounded-full bg-gray-100 text-gray-600 text-sm font-semibold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <input
                    value={instruction}
                    onChange={(e) => updateInstruction(index, e.target.value)}
                    placeholder="e.g., Basic understanding of HTML and CSS"
                    className={inputClass(false)}
                  />
                  <button
                    type="button"
                    onClick={() => removeInstruction(index)}
                    disabled={instructions.length === 1}
                    aria-label="Remove requirement"
                    className="shrink-0 text-gray-400 hover:text-red-500 disabled:opacity-40 disabled:cursor-not-allowed p-2 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
              ))}
              {errors.instructions && (
                <p className="text-red-600 text-sm">{errors.instructions}</p>
              )}
              <button
                type="button"
                onClick={addInstruction}
                className="self-start flex items-center gap-2 text-sm font-semibold text-green-600 hover:text-green-700 mt-2"
              >
                <Plus size={16} />
                Add Requirement
              </button>
            </div>
          </FormSection>

          {/* Tags */}
          <FormSection
            icon={<TagIcon size={18} />}
            title="Tags"
            subtitle="Help students discover your course via search keywords."
          >
            <div className="flex flex-wrap gap-2.5 mb-3">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="flex items-center gap-1.5 bg-green-100 text-green-800 text-sm font-medium pl-3 pr-2 py-1.5 rounded-md"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    aria-label={`Remove ${tag}`}
                    className="text-green-700/70 hover:text-red-500 transition-colors"
                  >
                    <X size={16} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-3">
              <input
                ref={tagInputRef}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                placeholder="Add tags like 'React', 'Node.js', etc."
                className={inputClass(!!errors.tags)}
              />
              <button
                type="button"
                onClick={addTag}
                className="shrink-0 flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold text-sm px-4 rounded-lg transition-colors"
              >
                <Plus size={16} />
                Add
              </button>
            </div>
            {errors.tags && (
              <p className="text-red-600 text-sm mt-2">{errors.tags}</p>
            )}
          </FormSection>

          {/* Thumbnail */}
          <FormSection
            icon={<ImagePlus size={18} />}
            title="Course Thumbnail"
            subtitle="A clear, eye-catching cover image for your course."
          >
            <div>
              <input
                ref={thumbnailInputRef}
                type="file"
                accept="image/*"
                onChange={handleThumbnailInput}
                className="hidden"
              />

              {thumbnailPreview ? (
                <div className="relative w-full max-w-lg rounded-lg overflow-hidden border-2 border-gray-200 group">
                  <img
                    src={thumbnailPreview}
                    alt="Thumbnail preview"
                    className="w-full aspect-video object-cover"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-center justify-center gap-3 opacity-0 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => thumbnailInputRef.current?.click()}
                      className="bg-white/90 text-gray-800 text-sm font-semibold px-4 py-2 rounded-md shadow-md"
                    >
                      Change
                    </button>
                    <button
                      type="button"
                      onClick={() => setThumbnailFile(null)}
                      className="bg-white/90 text-red-600 text-sm font-semibold px-4 py-2 rounded-md shadow-md flex items-center gap-1.5"
                    >
                      <ImageOff size={15} />
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => thumbnailInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={handleDrop}
                  className={`w-full max-w-lg cursor-pointer rounded-lg border-2 border-dashed p-10 flex flex-col items-center justify-center text-center transition-colors ${
                    dragActive
                      ? "border-green-500 bg-green-50"
                      : errors.thumbnail
                      ? "border-red-400 bg-red-50"
                      : "border-gray-300 hover:border-green-400 hover:bg-green-50/60"
                  }`}
                >
                  <div className="bg-green-100 text-green-600 rounded-full p-3 mb-4">
                    <ImagePlus size={24} />
                  </div>
                  <p className="text-sm font-semibold text-gray-700">
                    Click to upload or drag and drop
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    PNG, JPG, or WEBP. Recommended 16:9 aspect ratio.
                  </p>
                </div>
              )}
              {errors.thumbnail && (
                <p className="text-red-600 text-sm mt-2">
                  {errors.thumbnail}
                </p>
              )}
            </div>
          </FormSection>

          {/* Category + Price */}
          <FormSection
            icon={<Layers size={18} />}
            title="Category & Pricing"
            subtitle="Organize your course and set its price."
          >
            <div id="category">
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>

              {categoriesLoading ? (
                <div className="flex gap-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-10 w-28 rounded-full bg-gray-100 animate-pulse"
                    />
                  ))}
                </div>
              ) : categoriesError ? (
                <div className="flex items-center gap-3">
                  <p className="text-red-600 text-sm">{categoriesError}</p>
                  <button
                    type="button"
                    onClick={fetchCategories}
                    className="flex items-center gap-1.5 text-sm font-semibold text-green-600 hover:text-green-700"
                  >
                    <RefreshCw size={14} />
                    Retry
                  </button>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2.5">
                  {categories.map((cat) => (
                    <button
                      key={cat._id}
                      type="button"
                      onClick={() => setSelectedCategory(cat._id)}
                      title={cat.description}
                      className={`px-4 py-2 rounded-full text-sm font-medium border transition-all duration-200 ${
                        selectedCategory === cat._id
                          ? "bg-green-600 border-green-600 text-white shadow-md shadow-green-500/20"
                          : "bg-white border-gray-300 text-gray-700 hover:border-green-400 hover:text-green-600"
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              )}
              {errors.category && (
                <p className="text-red-600 text-sm mt-2">{errors.category}</p>
              )}
            </div>

            <FormField label="Price" error={errors.price} htmlFor="price">
              <div className="relative max-w-xs">
                <IndianRupee
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  id="price"
                  value={price}
                  onChange={(e) =>
                    setPrice(e.target.value.replace(/[^0-9.]/g, ""))
                  }
                  inputMode="decimal"
                  placeholder="e.g., 4999"
                  className={`${inputClass(!!errors.price)} pl-10`}
                />
              </div>
            </FormField>
          </FormSection>

          {submitError && (
            <p className="text-red-600 text-sm mt-6 text-center font-medium">
              {submitError}
            </p>
          )}

          {/* Actions */}
          <div className="mt-10 pt-6 border-t border-gray-200/80 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit("Draft")}
              className="flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-100 text-gray-800 font-semibold py-3 px-6 rounded-lg transition-colors disabled:opacity-50"
            >
              {submitting && status === "Draft" && (
                <Loader2 size={20} className="animate-spin" />
              )}
              Save as Draft
            </button>
            <button
              type="button"
              disabled={submitting}
              onClick={() => handleSubmit("Published")}
              className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 active:scale-[0.99] transition-all text-white font-semibold py-3 px-8 rounded-lg shadow-lg shadow-green-500/20 hover:shadow-xl hover:shadow-green-500/30"
            >
              {submitting && status === "Published" && (
                <Loader2 size={20} className="animate-spin" />
              )}
              Publish Course
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
