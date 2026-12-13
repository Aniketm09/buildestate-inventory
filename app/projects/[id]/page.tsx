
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

  // Verify logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Verify buyer role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect("/login");
  }

  if (profile.role !== "buyer") {
    redirect("/login?error=Unauthorized+access");
  }

  // Fetch project
  const { data: projectData, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, city, area, description, possession_date, cover_image"
    )
    .eq("id", id)
    .single();

  if (projectError || !projectData) {
    notFound();
  }

  const project = projectData as Project;

  // Fetch project towers
  const { data: towerData, error: towerError } = await supabase
    .from("towers")
    .select(
      "id, project_id, name, code, total_floors, units_per_floor"
    )
    .eq("project_id", id)
    .order("name");

  if (towerError) {
    throw new Error(towerError.message);
  }

  const towers = (towerData ?? []) as Tower[];
  const towerIds = towers.map((tower) => tower.id);

  let units: Unit[] = [];

  // Fetch tower units
  if (towerIds.length > 0) {
    const { data: unitData, error: unitError } = await supabase
      .from("units")
      .select(
        "id, tower_id, unit_number, floor_number, configuration, carpet_area, price, facing, status"
      )
      .in("tower_id", towerIds)
      .order("floor_number", { ascending: false });

    if (unitError) {
      throw new Error(unitError.message);
    }

    units = (unitData ?? []) as Unit[];
  }

  // Project inventory counts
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
    startingPrices.length > 0
      ? Math.min(...startingPrices)
      : null;

  const formatPrice = (price: number | null) => {
    if (price === null) return "Price not available";

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      {/* HEADER */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            href="/buyer/dashboard"
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-blue-700 p-2.5 text-white">
              <Building2 size={22} />
            </div>

            <span className="text-xl font-bold text-slate-950">
              BuildEstate
            </span>
          </Link>

          <Link
            href="/buyer/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-700"
          >
            <ArrowLeft size={17} />
            Back to Projects
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-8">
        {/* PROJECT DETAILS */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {project.cover_image ? (
            <img
              src={project.cover_image}
              alt={project.name}
              className="h-64 w-full object-cover"
            />
          ) : (
            <div className="flex h-56 items-center justify-center bg-gradient-to-br from-slate-800 to-blue-800 text-white">
              <Building2 size={65} />
            </div>
          )}

          <div className="p-6 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
              Residential Project
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-950">
              {project.name}
            </h1>

            <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
              <MapPin size={17} />
              {project.area}, {project.city}
            </p>

            {project.description && (
              <p className="mt-5 max-w-4xl text-sm leading-7 text-slate-600">
                {project.description}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-6 border-t border-slate-100 pt-5">
              <div>
                <p className="text-xs text-slate-500">
                  Starting Price
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatPrice(startingPrice)}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Available Units
                </p>
                <p className="mt-1 text-lg font-bold text-emerald-700">
                  {availableCount}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Total Towers
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {towers.length}
                </p>
              </div>

              <div>
                <p className="flex items-center gap-1 text-xs text-slate-500">
                  <CalendarDays size={13} />
                  Possession
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {project.possession_date
                    ? new Date(
                        project.possession_date
                      ).toLocaleDateString("en-IN")
                    : "Not specified"}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* INVENTORY COUNTS */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <p className="text-sm font-medium text-emerald-700">
              Available
            </p>
            <p className="mt-2 text-3xl font-bold text-emerald-800">
              {availableCount}
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
            <p className="text-sm font-medium text-amber-700">
              On Hold
            </p>
            <p className="mt-2 text-3xl font-bold text-amber-800">
              {onHoldCount}
            </p>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50 p-5">
            <p className="text-sm font-medium text-rose-700">
              Booked
            </p>
            <p className="mt-2 text-3xl font-bold text-rose-800">
              {bookedCount}
            </p>
          </div>
        </section>

        {/* INVENTORY EXPLORER */}
        <section className="mt-10">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-950">
              Explore Unit Inventory
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Select a tower and explore available apartments floor by floor.
            </p>
          </div>

          {towers.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <Building2
                size={40}
                className="mx-auto text-slate-400"
              />

              <h3 className="mt-4 font-bold text-slate-900">
                No towers available
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Inventory will appear here when the builder adds towers.
              </p>
            </div>
          ) : (
            <InventoryExplorer  projectId={project.id} towers={towers} units={units} />
          )}
        </section>
      </div>

      <footer className="mt-12 border-t border-slate-200 bg-white py-6 text-center text-sm text-slate-500">
        © 2026 BuildEstate. All rights reserved.
      </footer>
    </main>
  );
}
