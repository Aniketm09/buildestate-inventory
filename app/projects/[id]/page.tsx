
import { connection } from "next/server";
export const instant = false;

import { createClient } from "@/lib/supabase/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  CalendarDays,
  Building2,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  XCircle,
  Home,
  ArrowUpRight,
} from "lucide-react";

import InventoryExplorer from "./InventoryExplorer";

type Project = {
  id: string;
  name: string;
  city: string;
  area: string;
  description: string | null;
  possession_date: string | null;
  cover_image: string | null;
};

type Tower = {
  id: string;
  project_id: string;
  name: string;
  code: string;
  total_floors: number;
  units_per_floor: number;
};

type Unit = {
  id: string;
  tower_id: string;
  unit_number: string;
  floor_number: number;
  configuration: string | null;
  carpet_area: number | null;
  price: number | null;
  facing: string | null;
  status: "available" | "on_hold" | "booked";
};

export default async function BuyerProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  // Authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "buyer") {
    redirect("/login?error=Unauthorized+access");
  }

  // Fetch project and towers in parallel
  const [
    { data: projectData, error: projectError },
    { data: towerData, error: towerError },
  ] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, name, city, area, description, possession_date, cover_image"
      )
      .eq("id", id)
      .single(),

    supabase
      .from("towers")
      .select("id, project_id, name, code, total_floors, units_per_floor")
      .eq("project_id", id)
      .order("name"),
  ]);

  if (projectError || !projectData) notFound();

  if (towerError) throw new Error(towerError.message);

  const project = projectData as Project;
  const towers = (towerData ?? []) as Tower[];

  // Fetch units
  const towerIds = towers.map((tower) => tower.id);

  let units: Unit[] = [];

  if (towerIds.length > 0) {
    const { data: unitData, error: unitError } = await supabase
      .from("units")
      .select(
        "id, tower_id, unit_number, floor_number, configuration, carpet_area, price, facing, status"
      )
      .in("tower_id", towerIds)
      .order("floor_number", { ascending: false });

    if (unitError) throw new Error(unitError.message);

    units = (unitData ?? []) as Unit[];
  }

  // Inventory counts
  const availableCount = units.filter(
    (unit) => unit.status === "available"
  ).length;

  const onHoldCount = units.filter(
    (unit) => unit.status === "on_hold"
  ).length;

  const bookedCount = units.filter(
    (unit) => unit.status === "booked"
  ).length;

  const startingPrices = units
    .filter(
      (unit) =>
        unit.status === "available" &&
        unit.price !== null &&
        Number.isFinite(Number(unit.price)) &&
        Number(unit.price) > 0
    )
    .map((unit) => Number(unit.price));

  const startingPrice =
    startingPrices.length > 0 ? Math.min(...startingPrices) : null;

  const formatPrice = (price: number | null) => {
    if (price === null) return "Price unavailable";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  const possessionDate = project.possession_date
    ? new Date(project.possession_date + "T00:00:00").toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric",
        }
      )
    : "Not specified";

  return (
    <main className="min-h-screen bg-slate-50">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4 lg:px-8">

          <Link
            href="/buyer/dashboard"
            prefetch
            className="flex min-w-0 items-center gap-2.5"
          >
            <div className="shrink-0 rounded-xl bg-blue-700 p-2.5 text-white shadow-sm">
              <Building2 size={22} />
            </div>

            <div>
              <p className="text-lg font-extrabold tracking-tight text-slate-950">
                BuildEstate
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-slate-400">
                Property Inventory
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/buyer/holds"
              prefetch
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-blue-50 hover:text-blue-700"
            >
              My Holds
            </Link>

            <Link
              href="/buyer/dashboard"
              prefetch
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-800 sm:px-4 sm:text-sm"
            >
              <ArrowLeft size={16} />
              Back to Projects
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-8 lg:px-8">

        {/* BREADCRUMB */}
        <div className="mb-5 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <Link
            href="/buyer/dashboard"
            prefetch
            className="font-medium hover:text-blue-700"
          >
            Projects
          </Link>

          <span>/</span>

          <span className="font-semibold text-slate-800">
            {project.name}
          </span>
        </div>

        {/* PROJECT HERO */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl">

          <div className="relative">
            {project.cover_image ? (
              <img
                src={project.cover_image}
                alt={`${project.name} project`}
                className="h-48 w-full object-cover sm:h-64 lg:h-72"
              />
            ) : (
              <div className="flex h-48 items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 sm:h-64 lg:h-72">
                <div className="text-center text-white">
                  <Building2 size={54} className="mx-auto opacity-80" />
                  <p className="mt-3 text-sm font-semibold tracking-widest text-blue-100">
                    BUILDESTATE PROJECT
                  </p>
                </div>
              </div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

            <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-7 lg:p-9">
              <span className="inline-flex rounded-full border border-white/30 bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
                Project Overview
              </span>

              <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl">
                {project.name}
              </h1>

              <p className="mt-2 flex items-center gap-2 text-sm font-medium text-slate-200 sm:text-base">
                <MapPin size={17} className="shrink-0" />
                {project.area}, {project.city}
              </p>
            </div>
          </div>

          {/* PROJECT STATISTICS */}
          <div className="grid grid-cols-2 gap-5 p-4 sm:grid-cols-2 sm:p-7 lg:grid-cols-4">

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Starting Price
              </p>
              <p className="mt-2 text-lg font-extrabold text-slate-950 sm:text-2xl">
                {formatPrice(startingPrice)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Based on available units
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Available Units
              </p>
              <p className="mt-2 text-2xl font-extrabold text-emerald-700">
                {availableCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Ready to explore
              </p>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Towers
              </p>
              <p className="mt-2 text-2xl font-extrabold text-slate-950">
                {towers.length}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                In this project
              </p>
            </div>

            <div>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <CalendarDays size={14} />
                Possession
              </p>
              <p className="mt-2 text-base font-extrabold text-slate-950 sm:text-lg">
                {possessionDate}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Expected possession date
              </p>
            </div>
          </div>
        </section>

        {/* PROJECT DESCRIPTION */}
        {project.description && (
          <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:mt-6 sm:p-6">
            <div className="flex items-center gap-2">
              <Building2 size={19} className="text-blue-700" />
              <h2 className="text-lg font-bold text-slate-950">
                About This Project
              </h2>
            </div>

            <p className="mt-3 max-w-5xl whitespace-pre-line text-sm leading-7 text-slate-600">
              {project.description}
            </p>
          </section>
        )}

        {/* INVENTORY SUMMARY */}
        <section className="mt-7 sm:mt-8">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-xl font-extrabold text-slate-950">
                Inventory Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Current availability across all towers.
              </p>
            </div>

            <span className="text-sm font-semibold text-slate-500">
              {units.length} Total Units
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

            <div className="rounded-2xl border border-emerald-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-emerald-700">
                    Available
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-emerald-800">
                    {availableCount}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-100 p-3 text-emerald-700">
                  <CheckCircle2 size={24} />
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-emerald-100">
                <div
                  className="h-full rounded-full bg-emerald-500"
                  style={{
                    width: `${units.length ? (availableCount / units.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-amber-700">
                    On Hold
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-amber-800">
                    {onHoldCount}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-100 p-3 text-amber-700">
                  <Clock3 size={24} />
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-amber-100">
                <div
                  className="h-full rounded-full bg-amber-400"
                  style={{
                    width: `${units.length ? (onHoldCount / units.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-white p-4 shadow-sm sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-rose-700">
                    Booked
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-rose-800">
                    {bookedCount}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-100 p-3 text-rose-700">
                  <XCircle size={24} />
                </div>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-rose-100">
                <div
                  className="h-full rounded-full bg-rose-500"
                  style={{
                    width: `${units.length ? (bookedCount / units.length) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </section>

        {/* INVENTORY EXPLORER */}
        <section className="mt-8 sm:mt-10" id="inventory">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Find Your Unit
              </p>

              <h2 className="mt-2 text-xl font-extrabold text-slate-950 sm:text-3xl">
                Explore Unit Inventory
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Select a tower, explore floors and view individual unit details.
              </p>
            </div>

            <Link
              href="/buyer/holds"
              prefetch
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-blue-300 hover:text-blue-700"
            >
              My Holds
              <ArrowUpRight size={16} />
            </Link>
          </div>

          {towers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">
              <Building2 size={42} className="mx-auto text-slate-400" />

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                No towers available
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Inventory will appear here when the builder adds towers.
              </p>
            </div>
          ) : (
            <InventoryExplorer
              projectId={project.id}
              towers={towers}
              units={units}
            />
          )}
        </section>
      </div>

      {/* FOOTER */}
      <footer className="mt-10 border-t border-slate-200 bg-white py-6 sm:mt-14 sm:py-7">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 text-sm text-slate-500 sm:px-6 lg:px-8">
          <span>© 2026 BuildEstate. All rights reserved.</span>

          <span className="flex items-center gap-2">
            <Home size={15} />
            Property Inventory Platform
          </span>
        </div>
      </footer>
    </main>
  );
}
