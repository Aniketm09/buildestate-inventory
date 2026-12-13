
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";

import {
  Building2,
  Layers3,
  Home,
  CheckCircle2,
  Clock3,
  XCircle,
  Plus,
  ArrowUpRight,
  MapPin,
  CalendarDays,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import { logout } from "@/app/auth/actions";

type Unit = {
  id: string;
  status: string;
  tower_id: string;
};

type Tower = {
  id: string;
  project_id: string;
  name: string;
  code: string;
  total_floors: number;
  units_per_floor: number;
};

type Project = {
  id: string;
  name: string;
  city: string;
  area: string;
  possession_date: string | null;
  created_at: string;
};

function getCounts(units: Unit[]) {
  return {
    total: units.length,
    available: units.filter((unit) => unit.status === "available").length,
    onHold: units.filter((unit) => unit.status === "on_hold").length,
    booked: units.filter((unit) => unit.status === "booked").length,
  };
}

function StatusCounts({
  available,
  onHold,
  booked,
}: {
  available: number;
  onHold: number;
  booked: number;
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-xl bg-emerald-50 p-3">
        <div className="flex items-center gap-1 text-emerald-700">
          <CheckCircle2 size={15} />
          <span className="text-xs font-medium">Available</span>
        </div>
        <p className="mt-1 text-xl font-bold text-emerald-800">
          {available}
        </p>
      </div>

      <div className="rounded-xl bg-amber-50 p-3">
        <div className="flex items-center gap-1 text-amber-700">
          <Clock3 size={15} />
          <span className="text-xs font-medium">On Hold</span>
        </div>
        <p className="mt-1 text-xl font-bold text-amber-800">
          {onHold}
        </p>
      </div>

      <div className="rounded-xl bg-rose-50 p-3">
        <div className="flex items-center gap-1 text-rose-700">
          <XCircle size={15} />
          <span className="text-xs font-medium">Booked</span>
        </div>
        <p className="mt-1 text-xl font-bold text-rose-800">
          {booked}
        </p>
      </div>
    </div>
  );
}

async function BuilderDashboardContent() {
  await connection();

  const supabase = await createClient();

  // Verify logged-in user
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Verify builder role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("full_name, role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "builder") {
    redirect("/buyer/dashboard");
  }

  // Fetch builder projects
  const { data: projects, error: projectError } = await supabase
    .from("projects")
    .select("id, name, city, area, possession_date, created_at")
    .eq("created_by", user.id)
    .order("created_at", { ascending: false });

  if (projectError) {
    throw new Error(projectError.message);
  }

  const projectList = (projects ?? []) as Project[];
  const projectIds = projectList.map((project) => project.id);

  let towers: Tower[] = [];
  let units: Unit[] = [];

  // Fetch towers belonging to builder projects
  if (projectIds.length > 0) {
    const { data: towerData, error: towerError } = await supabase
      .from("towers")
      .select(
        "id, project_id, name, code, total_floors, units_per_floor"
      )
      .in("project_id", projectIds)
      .order("name");

    if (towerError) {
      throw new Error(towerError.message);
    }

    towers = (towerData ?? []) as Tower[];

    const towerIds = towers.map((tower) => tower.id);

    // Fetch units belonging to those towers
    if (towerIds.length > 0) {
      const { data: unitData, error: unitError } = await supabase
        .from("units")
        .select("id, status, tower_id")
        .in("tower_id", towerIds);

      if (unitError) {
        throw new Error(unitError.message);
      }

      units = (unitData ?? []) as Unit[];
    }
  }

  // Overall inventory counts
  const overall = getCounts(units);

  const totalTowers = towers.length;

  const stats = [
    {
      label: "Total Projects",
      value: projectList.length,
      icon: Building2,
      color: "bg-blue-50 text-blue-700",
    },
    {
      label: "Total Towers",
      value: totalTowers,
      icon: Layers3,
      color: "bg-indigo-50 text-indigo-700",
    },
    {
      label: "Total Units",
      value: overall.total,
      icon: Home,
      color: "bg-slate-100 text-slate-700",
    },
    {
      label: "Available Units",
      value: overall.available,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-700",
    },
    {
      label: "On Hold",
      value: overall.onHold,
      icon: Clock3,
      color: "bg-amber-50 text-amber-700",
    },
    {
      label: "Booked Units",
      value: overall.booked,
      icon: XCircle,
      color: "bg-rose-50 text-rose-700",
    },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <Link
            href="/builder/dashboard"
            className="flex items-center gap-3"
          >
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
          </Link>

          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {profile.full_name || "Builder"}
              </p>
              <p className="text-xs text-slate-500">
                Builder Account
              </p>
            </div>

            <form action={logout}>
              <button
                type="submit"
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Logout
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-5 py-9 lg:px-8">
        {/* Welcome */}
        <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-blue-700">
              BUILDER OVERVIEW
            </p>

            <h2 className="mt-2 text-3xl font-bold text-slate-900">
              Welcome back, {profile.full_name || "Builder"}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Manage your projects, towers and property inventory.
            </p>
          </div>

          <Link
            href="/builder/projects/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-800"
          >
            <Plus size={18} />
            Create New Project
          </Link>
        </section>

        {/* Overall Statistics */}
        <section className="mt-8">
          <h3 className="mb-4 text-lg font-bold text-slate-900">
            Overall Inventory Overview
          </h3>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-3xl font-bold text-slate-900">
                    {stat.value}
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    {stat.label}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Project-wise and Tower-wise Inventory */}
        <section className="mt-10">
          <div className="mb-5">
            <h3 className="text-xl font-bold text-slate-900">
              Project-wise & Tower-wise Inventory
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              View Available, On Hold and Booked units for every project
              and tower.
            </p>
          </div>

          {projectList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Building2
                size={35}
                className="mx-auto text-blue-700"
              />

              <h4 className="mt-5 text-lg font-bold text-slate-900">
                No projects created yet
              </h4>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Create your first project to start managing towers
                and unit inventory.
              </p>

              <Link
                href="/builder/projects/new"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800"
              >
                <Plus size={18} />
                Create Your First Project
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {projectList.map((project) => {
                // Towers belonging to this project
                const projectTowers = towers.filter(
                  (tower) => tower.project_id === project.id
                );

                // All units belonging to this project's towers
                const projectTowerIds = projectTowers.map(
                  (tower) => tower.id
                );

                const projectUnits = units.filter((unit) =>
                  projectTowerIds.includes(unit.tower_id)
                );

                const projectCounts = getCounts(projectUnits);

                return (
                  <article
                    key={project.id}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                  >
                    {/* Project Header */}
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                        <div>
                          <div className="flex items-center gap-2">
                            <Building2
                              size={21}
                              className="text-blue-700"
                            />

                            <h4 className="text-xl font-bold text-slate-900">
                              {project.name}
                            </h4>
                          </div>

                          <p className="mt-2 flex items-center gap-1 text-sm text-slate-500">
                            <MapPin size={15} />
                            {project.area}, {project.city}
                          </p>

                          <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                            <CalendarDays size={14} />
                            Possession:{" "}
                            {project.possession_date
                              ? new Date(
                                  project.possession_date
                                ).toLocaleDateString("en-IN")
                              : "Not set"}
                          </p>
                        </div>

                        <Link
                          href={`/builder/projects/${project.id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
                        >
                          Manage Project
                          <ArrowUpRight size={16} />
                        </Link>
                      </div>

                      {/* Project-level counts */}
                      <div className="mt-6">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                          <h5 className="font-semibold text-slate-800">
                            Project Inventory Summary
                          </h5>

                          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                            {projectTowers.length} Towers ·{" "}
                            {projectCounts.total} Units
                          </span>
                        </div>

                        <StatusCounts
                          available={projectCounts.available}
                          onHold={projectCounts.onHold}
                          booked={projectCounts.booked}
                        />
                      </div>
                    </div>

                    {/* Tower-wise counts */}
                    <div className="bg-slate-50 p-5 sm:p-6">
                      <div className="mb-4 flex items-center gap-2">
                        <Layers3
                          size={19}
                          className="text-indigo-700"
                        />

                        <h5 className="font-bold text-slate-900">
                          Tower-wise Inventory
                        </h5>
                      </div>

                      {projectTowers.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-center">
                          <p className="text-sm text-slate-500">
                            No towers added to this project yet.
                          </p>
                        </div>
                      ) : (
                        <div className="grid gap-4 lg:grid-cols-2">
                          {projectTowers.map((tower) => {
                            const towerUnits = units.filter(
                              (unit) => unit.tower_id === tower.id
                            );

                            const towerCounts = getCounts(towerUnits);

                            return (
                              <div
                                key={tower.id}
                                className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                              >
                                <div className="mb-4 flex items-start justify-between gap-3">
                                  <div>
                                    <h6 className="font-bold text-slate-900">
                                      {tower.name}
                                    </h6>

                                    <p className="mt-1 text-xs text-slate-500">
                                      Code: {tower.code} ·{" "}
                                      {tower.total_floors} Floors ·{" "}
                                      {tower.units_per_floor} Units/Floor
                                    </p>
                                  </div>

                                  <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-bold text-indigo-700">
                                    {towerCounts.total} Units
                                  </span>
                                </div>

                                <StatusCounts
                                  available={towerCounts.available}
                                  onHold={towerCounts.onHold}
                                  booked={towerCounts.booked}
                                />

                                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                  <p className="text-xs text-slate-400">
                                    Tower inventory
                                  </p>

                                  <Link
                                    href={`/builder/projects/${project.id}`}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900"
                                  >
                                    Manage Units
                                    <ArrowUpRight size={14} />
                                  </Link>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Overall Inventory Distribution */}
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-700">
              <Layers3 size={22} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Overall Inventory Distribution
              </h3>

              <p className="text-sm text-slate-500">
                Unit availability across all your projects.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {[
              {
                label: "Available",
                count: overall.available,
                color: "bg-emerald-500",
              },
              {
                label: "On Hold",
                count: overall.onHold,
                color: "bg-amber-400",
              },
              {
                label: "Booked",
                count: overall.booked,
                color: "bg-rose-500",
              },
            ].map((item) => {
              const percentage =
                overall.total > 0
                  ? (item.count / overall.total) * 100
                  : 0;

              return (
                <div key={item.label}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-medium text-slate-700">
                      {item.label}
                    </span>

                    <span className="font-semibold text-slate-900">
                      {item.count} ({Math.round(percentage)}%)
                    </span>
                  </div>

                  <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${item.color}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

function DashboardLoading() {
  return (
    <main className="min-h-screen bg-slate-50 p-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="h-12 w-64 rounded-xl bg-slate-200" />

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-36 rounded-2xl bg-white"
            />
          ))}
        </div>

        <div className="h-64 rounded-2xl bg-white" />
      </div>
    </main>
  );
}

export default function BuilderDashboard() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <BuilderDashboardContent />
    </Suspense>
  );
}
