
import { connection } from "next/server";
export const instant = false;

import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Building2,
  MapPin,
  CalendarDays,
  Home,
  Clock3,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";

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
};

type Unit = {
  id: string;
  tower_id: string;
  status: string;
  price: number | null;
};

function formatPrice(price: number | null) {
  if (price === null || !Number.isFinite(price)) {
    return "Price not available";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function BuyerDashboard() {
  await connection();

  const supabase = await createClient();

  // VERIFY AUTHENTICATED USER
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // VERIFY BUYER ROLE
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    redirect("/login");
  }

  if (profile.role !== "buyer") {
    redirect("/login?error=Unauthorized+access");
  }

  // FETCH PROJECTS
  const { data: projects, error: projectError } = await supabase
    .from("projects")
    .select(
      "id, name, city, area, description, possession_date, cover_image"
    )
    .order("created_at", { ascending: false });

  if (projectError) {
    throw new Error(projectError.message);
  }

  const projectList = (projects ?? []) as Project[];
  const projectIds = projectList.map((project) => project.id);

  let towers: Tower[] = [];
  let units: Unit[] = [];

  // FETCH TOWERS
  if (projectIds.length > 0) {
    const { data: towerData, error: towerError } = await supabase
      .from("towers")
      .select("id, project_id")
      .in("project_id", projectIds);

    if (towerError) {
      throw new Error(towerError.message);
    }

    towers = (towerData ?? []) as Tower[];

    const towerIds = towers.map((tower) => tower.id);

    // FETCH INVENTORY
    if (towerIds.length > 0) {
      const { data: unitData, error: unitError } = await supabase
        .from("units")
        .select("id, tower_id, status, price")
        .in("tower_id", towerIds);

      if (unitError) {
        throw new Error(unitError.message);
      }

      units = (unitData ?? []) as Unit[];
    }
  }

  // FETCH BUYER ACTIVE HOLDS
  const { count: holdCount, error: holdError } = await supabase
    .from("units")
    .select("id", { count: "exact", head: true })
    .eq("held_by", user.id)
    .eq("status", "on_hold");

  if (holdError) {
    throw new Error(holdError.message);
  }

  const activeHolds = holdCount ?? 0;

  // OVERALL AVAILABLE INVENTORY
  const totalAvailableUnits = units.filter(
    (unit) => unit.status === "available"
  ).length;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* RESPONSIVE NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <Link
            href="/buyer/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-xl font-bold text-white">
              B
            </div>

            <span className="text-lg font-bold text-slate-950 sm:text-xl">
              BuildEstate
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">
                {profile.full_name || "Buyer"}
              </p>

              <p className="text-xs text-slate-500">
                Buyer Account
              </p>
            </div>

            {/* ON HOLD BUTTON */}
            <Link
              href="/buyer/holds"
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              <Clock3 size={16} />
              <span>On Hold</span>
              <span className="rounded-full bg-amber-200 px-1.5 text-xs">
                {activeHolds}
              </span>
            </Link>

            {/* LOGOUT BUTTON */}
            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-10">
        {/* WELCOME SECTION */}
        <section className="rounded-2xl bg-[#101d35] p-6 text-white sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-widest text-blue-300">
            Buyer Dashboard
          </p>

          <h1 className="mt-4 text-2xl font-bold sm:text-4xl">
            Welcome back, {profile.full_name || "Buyer"}!
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
            Discover residential projects, explore available homes
            and find the perfect property for your future.
          </p>

          <Link
            href="#projects"
            className="mt-7 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500"
          >
            Explore Projects
            <ArrowRight size={18} />
          </Link>
        </section>

        {/* BUYER STATISTICS */}
        <section className="mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                <Building2 size={22} />
              </div>

              <p className="text-sm font-medium text-slate-500">
                Total Projects
              </p>
            </div>

            <p className="mt-4 text-3xl font-bold text-slate-950">
              {projectList.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                <CheckCircle2 size={22} />
              </div>

              <p className="text-sm font-medium text-slate-500">
                Available Units
              </p>
            </div>

            <p className="mt-4 text-3xl font-bold text-emerald-700">
              {totalAvailableUnits}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-700">
                <Clock3 size={22} />
              </div>

              <p className="text-sm font-medium text-slate-500">
                My Active Holds
              </p>
            </div>

            <p className="mt-4 text-3xl font-bold text-blue-700">
              {activeHolds} / 2
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Maximum 2 active holds
            </p>
          </div>
        </section>

        {/* PROJECT LIST */}
        <section id="projects" className="mt-10 sm:mt-12">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-2xl font-bold text-slate-950">
                Explore Projects
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Discover available homes and compare properties.
              </p>
            </div>

            <span className="text-sm font-semibold text-slate-500">
              {projectList.length} Projects
            </span>
          </div>

          {projectList.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12">
              <Building2
                size={42}
                className="mx-auto text-blue-700"
              />

              <h3 className="mt-5 text-xl font-bold text-slate-900">
                No projects available yet
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">
                New projects will appear here when builders add
                their property inventory.
              </p>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {projectList.map((project) => {
                // TOWERS FOR THIS PROJECT
                const projectTowers = towers.filter(
                  (tower) => tower.project_id === project.id
                );

                const towerIds = projectTowers.map(
                  (tower) => tower.id
                );

                // UNITS FOR THIS PROJECT
                const projectUnits = units.filter((unit) =>
                  towerIds.includes(unit.tower_id)
                );

                // AVAILABLE UNITS
                const availableUnits = projectUnits.filter(
                  (unit) => unit.status === "available"
                );

                // STARTING PRICE
                const availablePrices = availableUnits
                  .map((unit) => unit.price)
                  .filter(
                    (price): price is number =>
                      price !== null &&
                      Number.isFinite(price) &&
                      price > 0
                  );

                const startingPrice =
                  availablePrices.length > 0
                    ? Math.min(...availablePrices)
                    : null;

                return (
                  <article
                    key={project.id}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    {/* PROJECT IMAGE */}
                    {project.cover_image ? (
                      <div className="h-44 overflow-hidden bg-slate-200">
                        <img
                          src={project.cover_image}
                          alt={project.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-44 items-center justify-center bg-gradient-to-br from-slate-800 to-blue-700 text-white">
                        <Building2 size={55} />
                      </div>
                    )}

                    <div className="p-5 sm:p-6">
                      {/* PROJECT NAME */}
                      <h3 className="text-xl font-bold text-slate-950">
                        {project.name}
                      </h3>

                      <p className="mt-2 flex items-center gap-1 text-sm text-slate-500">
                        <MapPin size={15} />
                        {project.area}, {project.city}
                      </p>

                      {/* DESCRIPTION */}
                      <p className="mt-4 line-clamp-2 text-sm leading-6 text-slate-600">
                        {project.description ||
                          "Discover this residential project."}
                      </p>

                      {/* PROJECT INFORMATION */}
                      <div className="mt-5 space-y-3 border-y border-slate-100 py-4">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm text-slate-500">
                            Starting Price
                          </span>

                          <span className="text-right text-sm font-bold text-slate-900">
                            {formatPrice(startingPrice)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm text-slate-500">
                            Available Units
                          </span>

                          <span className="flex items-center gap-1 text-sm font-bold text-emerald-700">
                            <Home size={15} />
                            {availableUnits.length}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm text-slate-500">
                            Total Towers
                          </span>

                          <span className="text-sm font-semibold text-slate-800">
                            {projectTowers.length}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-3">
                          <span className="flex items-center gap-1 text-sm text-slate-500">
                            <CalendarDays size={14} />
                            Possession
                          </span>

                          <span className="text-right text-sm font-semibold text-slate-800">
                            {project.possession_date
                              ? new Date(
                                  project.possession_date
                                ).toLocaleDateString("en-IN")
                              : "Not specified"}
                          </span>
                        </div>
                      </div>

                      {/* VIEW PROJECT BUTTON */}
                      <Link
                        href={`/projects/${project.id}`}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
                      >
                        View Project & Inventory
                        <ArrowRight size={17} />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* MANAGE HOLDS SECTION */}
        <section className="mt-10 rounded-2xl border border-blue-100 bg-blue-50 p-5 sm:flex sm:items-center sm:justify-between sm:p-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Manage Your Unit Holds
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              View your held properties and release a hold when needed.
            </p>
          </div>

          <Link
            href="/buyer/holds"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800 sm:mt-0 sm:w-auto"
          >
            View My Holds
            <ArrowRight size={17} />
          </Link>
        </section>
      </div>

      {/* FOOTER */}
      <footer className="mt-16 border-t border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
        © 2026 BuildEstate. All rights reserved.
      </footer>
    </main>
  );
}
