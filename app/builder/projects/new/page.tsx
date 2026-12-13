
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarDays,
  ImagePlus,
  MapPin,
  Save,
} from "lucide-react";

import { createProject } from "./actions";

// Allow this page to render at request time.
export const instant = false;

type NewProjectPageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function NewProjectPage({
  searchParams,
}: NewProjectPageProps) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-5 py-4">
          <div className="rounded-xl bg-blue-700 p-2.5 text-white">
            <Building2 size={23} />
          </div>

          <div>
            <h1 className="text-lg font-bold text-slate-900">
              BuildEstate
            </h1>
            <p className="text-xs text-slate-500">
              Builder Workspace
            </p>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-5 py-9">
        {/* Back Navigation */}
        <Link
          href="/builder/dashboard"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-700"
        >
          <ArrowLeft size={17} />
          Back to Dashboard
        </Link>

        {/* Page Heading */}
        <div className="mt-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Project Management
          </p>

          <h2 className="mt-2 text-3xl font-bold text-slate-900">
            Create New Project
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Add your real estate project details to start managing towers
            and unit inventory.
          </p>
        </div>

        {/* Project Form */}
        <form
          action={createProject}
          className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* Error Message */}
          {params.error && (
            <div
              role="alert"
              className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
            >
              {params.error}
            </div>
          )}

          {/* Basic Information */}
          <div className="mb-7 border-b border-slate-100 pb-5">
            <h3 className="text-lg font-bold text-slate-900">
              Basic Information
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Enter the basic details of your development.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            {/* Project Name */}
            <div className="sm:col-span-2">
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Project Name <span className="text-red-500">*</span>
              </label>

              <input
                id="name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={120}
                placeholder="e.g. Green Valley Residency"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* City */}
            <div>
              <label
                htmlFor="city"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                City <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <MapPin
                  size={17}
                  className="absolute left-3 top-3.5 text-slate-400"
                />

                <input
                  id="city"
                  name="city"
                  type="text"
                  required
                  maxLength={100}
                  placeholder="e.g. Pune"
                  className="w-full rounded-xl border border-slate-300 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
                />
              </div>
            </div>

            {/* Area */}
            <div>
              <label
                htmlFor="area"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Area / Locality <span className="text-red-500">*</span>
              </label>

              <input
                id="area"
                name="area"
                type="text"
                required
                maxLength={150}
                placeholder="e.g. Hinjewadi Phase 1"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Description */}
            <div className="sm:col-span-2">
              <label
                htmlFor="description"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Project Description <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                name="description"
                required
                minLength={10}
                rows={5}
                maxLength={2000}
                placeholder="Describe your project, amenities, facilities and key features..."
                className="w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Possession Date */}
            <div>
              <label
                htmlFor="possession_date"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <CalendarDays size={16} />
                Possession Date <span className="text-red-500">*</span>
              </label>

              <input
                id="possession_date"
                name="possession_date"
                type="date"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />
            </div>

            {/* Cover Image */}
            <div>
              <label
                htmlFor="cover_image"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <ImagePlus size={16} />
                Cover Image URL
                <span className="font-normal text-slate-400">
                  (Optional)
                </span>
              </label>

              <input
                id="cover_image"
                name="cover_image"
                type="url"
                maxLength={2048}
                placeholder="https://example.com/project.jpg"
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-600 focus:ring-4 focus:ring-blue-100"
              />

              <p className="mt-2 text-xs text-slate-400">
                Enter a publicly accessible image URL.
              </p>
            </div>
          </div>

          {/* Form Actions */}
          <div className="mt-8 flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-6 sm:flex-row">
            <Link
              href="/builder/dashboard"
              className="rounded-xl border border-slate-300 px-6 py-3 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
            >
              <Save size={17} />
              Create Project
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
