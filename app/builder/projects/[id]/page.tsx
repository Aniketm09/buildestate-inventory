
export const instant = false;

import { connection } from "next/server";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Plus,
  Layers3,
  Home,
  CheckCircle2,
  Clock3,
  XCircle,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";
import {
  createTower,
  updateUnit,
  updateUnitStatus,
} from "./actions";

type Unit = {
  id: string;
  tower_id: string;
  unit_number: string;
  floor_number: number;
  configuration: string | null;
  carpet_area: number | null;
  price: number | null;
  facing: string | null;
  status: string;
};

type Tower = {
  id: string;
  project_id: string;
  name: string;
  code: string;
  total_floors: number;
  units_per_floor: number;
};

export default async function ProjectManagementPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();

  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (!profile || profile.role !== "builder") {
    redirect("/buyer/dashboard");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("*")
    .eq("id", id)
    .eq("created_by", user.id)
    .single();

  if (projectError || !project) notFound();

  const { data: towerData, error: towerError } = await supabase
    .from("towers")
    .select("id, project_id, name, code, total_floors, units_per_floor")
    .eq("project_id", id)
    .order("created_at", { ascending: true });

  if (towerError) throw new Error(towerError.message);

  const towers: Tower[] = towerData ?? [];
  const towerIds = towers.map((tower) => tower.id);

  let units: Unit[] = [];

  if (towerIds.length > 0) {
    const { data: unitData, error: unitError } = await supabase
      .from("units")
      .select(
        "id, tower_id, unit_number, floor_number, configuration, carpet_area, price, facing, status"
      )
      .in("tower_id", towerIds)
      .order("floor_number", { ascending: true })
      .order("unit_number", { ascending: true });

    if (unitError) throw new Error(unitError.message);

    units = (unitData ?? []) as Unit[];
  }

  const available = units.filter(
    (unit) => unit.status === "available"
  ).length;

  const onHold = units.filter(
    (unit) => unit.status === "on_hold"
  ).length;

  const booked = units.filter(
    (unit) => unit.status === "booked"
  ).length;

  const stats = [
    { label: "Total Towers", value: towers.length, icon: Building2 },
    { label: "Total Units", value: units.length, icon: Home },
    { label: "Available", value: available, icon: CheckCircle2 },
    { label: "On Hold", value: onHold, icon: Clock3 },
    { label: "Booked", value: booked, icon: XCircle },
  ];

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            href="/builder/dashboard"
            className="flex items-center gap-3"
          >
            <div className="rounded-xl bg-blue-700 p-3 text-white">
              <Building2 size={23} />
            </div>

            <div>
              <h1 className="font-extrabold text-slate-950">
                BuildEstate
              </h1>
              <p className="text-xs text-slate-500">
                Builder Workspace
              </p>
            </div>
          </Link>

          <Link
            href="/builder/dashboard"
            className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-8">
        {/* Project Details */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <p className="text-sm font-bold uppercase tracking-wider text-blue-700">
            Project Management
          </p>

          <h2 className="mt-2 text-3xl font-extrabold text-slate-950">
            {project.name}
          </h2>

          <p className="mt-2 text-sm text-slate-600">
            {project.area}, {project.city}
          </p>

          <p className="mt-4 max-w-3xl text-sm leading-6 text-slate-600">
            {project.description}
          </p>

          <p className="mt-3 text-sm text-slate-500">
            Possession:{" "}
            {project.possession_date
              ? new Date(project.possession_date).toLocaleDateString("en-IN")
              : "Not set"}
          </p>
        </section>

        {/* Statistics */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <Icon size={20} className="text-blue-700" />
                </div>

                <p className="mt-3 text-3xl font-extrabold text-slate-950">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </section>

        {/* Add Tower */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Plus size={22} />
            </div>

            <div>
              <h3 className="text-xl font-bold text-slate-950">
                Add New Tower
              </h3>
              <p className="text-sm text-slate-500">
                Create a tower and automatically generate its units.
              </p>
            </div>
          </div>

          <form action={createTower} className="grid gap-4 md:grid-cols-5">
            <input type="hidden" name="project_id" value={id} />

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tower Name
              </label>
              <input
                name="name"
                required
                placeholder="Tower A"
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Tower Code
              </label>
              <input
                name="code"
                required
                maxLength={8}
                placeholder="A"
                className="w-full rounded-xl border border-slate-300 px-3 py-3 uppercase text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Number of Floors
              </label>
              <input
                name="total_floors"
                type="number"
                min="1"
                max="100"
                required
                placeholder="10"
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Units per Floor
              </label>
              <input
                name="units_per_floor"
                type="number"
                min="1"
                max="50"
                required
                placeholder="4"
                className="w-full rounded-xl border border-slate-300 px-3 py-3 text-slate-900 outline-none focus:border-blue-600"
              />
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-blue-700 px-4 py-3 font-bold text-white hover:bg-blue-800"
              >
                Generate Units
              </button>
            </div>
          </form>

          <p className="mt-3 text-xs text-slate-500">
            Example: 10 floors × 4 units = 40 automatically generated units.
          </p>
        </section>

        {/* Tower Inventory */}
        <section className="space-y-6">
          <div>
            <h3 className="text-2xl font-extrabold text-slate-950">
              Tower Inventory
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Edit property details and manage unit availability.
            </p>
          </div>

          {towers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Layers3 className="mx-auto text-slate-400" size={36} />

              <h4 className="mt-4 font-bold text-slate-900">
                No towers added yet
              </h4>

              <p className="mt-2 text-sm text-slate-500">
                Use the form above to add your first tower and generate units.
              </p>
            </div>
          ) : (
            towers.map((tower) => {
              const towerUnits = units.filter(
                (unit) => unit.tower_id === tower.id
              );

              const towerAvailable = towerUnits.filter(
                (unit) => unit.status === "available"
              ).length;

              const towerOnHold = towerUnits.filter(
                (unit) => unit.status === "on_hold"
              ).length;

              const towerBooked = towerUnits.filter(
                (unit) => unit.status === "booked"
              ).length;

              return (
                <article
                  key={tower.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                >
                  {/* Tower Header */}
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-200 bg-slate-50 p-5 md:flex-row md:items-center">
                    <div>
                      <h4 className="text-xl font-extrabold text-slate-950">
                        {tower.name}
                      </h4>

                      <p className="mt-1 text-sm text-slate-500">
                        Code: {tower.code} · {tower.total_floors} floors ·{" "}
                        {tower.units_per_floor} units per floor ·{" "}
                        {towerUnits.length} total units
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2 text-xs font-bold">
                      <span className="rounded-lg bg-emerald-100 px-3 py-2 text-emerald-800">
                        {towerAvailable} Available
                      </span>

                      <span className="rounded-lg bg-amber-100 px-3 py-2 text-amber-800">
                        {towerOnHold} On Hold
                      </span>

                      <span className="rounded-lg bg-rose-100 px-3 py-2 text-rose-800">
                        {towerBooked} Booked
                      </span>
                    </div>
                  </div>

                  {/* Units Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[1100px] text-left text-sm">
                      <thead className="bg-slate-100 text-xs uppercase text-slate-600">
                        <tr>
                          <th className="px-4 py-3">Unit</th>
                          <th className="px-4 py-3">Configuration</th>
                          <th className="px-4 py-3">Area (sq ft)</th>
                          <th className="px-4 py-3">Price (₹)</th>
                          <th className="px-4 py-3">Facing</th>
                          <th className="px-4 py-3">Save details</th>
                          <th className="px-4 py-3">Status</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-100">
                        {towerUnits.map((unit) => (
                          <tr key={unit.id} className="align-middle">
                            <td className="px-4 py-3 font-bold text-slate-900">
                              {unit.unit_number}
                            </td>

                            <td colSpan={5} className="px-2 py-2">
                              <form
                                action={updateUnit}
                                className="grid grid-cols-5 items-center gap-2"
                              >
                                <input
                                  type="hidden"
                                  name="project_id"
                                  value={id}
                                />

                                <input
                                  type="hidden"
                                  name="tower_id"
                                  value={tower.id}
                                />

                                <input
                                  type="hidden"
                                  name="unit_id"
                                  value={unit.id}
                                />

                                {/* BHK */}
                                <select
                                  name="configuration"
                                  defaultValue={unit.configuration || ""}
                                  required
                                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-800"
                                >
                                  <option value="">Select BHK</option>
                                  <option value="1 BHK">1 BHK</option>
                                  <option value="2 BHK">2 BHK</option>
                                  <option value="3 BHK">3 BHK</option>
                                </select>

                                {/* Carpet Area */}
                                <input
                                  name="carpet_area"
                                  type="number"
                                  min="1"
                                  step="0.01"
                                  required
                                  defaultValue={unit.carpet_area ?? ""}
                                  placeholder="Area"
                                  className="w-full rounded-lg border border-slate-300 px-2 py-2 text-slate-800"
                                />

                                {/* Price */}
                                <input
                                  name="price"
                                  type="number"
                                  min="0"
                                  step="0.01"
                                  required
                                  defaultValue={unit.price ?? ""}
                                  placeholder="Price in ₹"
                                  className="w-full rounded-lg border border-slate-300 px-2 py-2 text-slate-800"
                                />

                                {/* Facing dropdown */}
                                <select
                                  name="facing"
                                  defaultValue={unit.facing || ""}
                                  required
                                  className="w-full rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-800"
                                >
                                  <option value="">Select Facing</option>
                                  <option value="East">East</option>
                                  <option value="West">West</option>
                                  <option value="North">North</option>
                                  <option value="South">South</option>
                                </select>

                                <button
                                  type="submit"
                                  className="rounded-lg bg-blue-700 px-3 py-2 font-semibold text-white hover:bg-blue-800"
                                >
                                  Save
                                </button>
                              </form>
                            </td>

                            {/* Unit Status */}
                            <td className="px-4 py-3">
                              <form
                                action={updateUnitStatus}
                                className="flex items-center gap-2"
                              >
                                <input
                                  type="hidden"
                                  name="project_id"
                                  value={id}
                                />

                                <input
                                  type="hidden"
                                  name="tower_id"
                                  value={tower.id}
                                />

                                <input
                                  type="hidden"
                                  name="unit_id"
                                  value={unit.id}
                                />

                                <select
                                  name="status"
                                  defaultValue={unit.status}
                                  className="rounded-lg border border-slate-300 bg-white px-2 py-2 text-slate-800"
                                >
                                  <option value="available">Available</option>
                                  <option value="on_hold">On Hold</option>
                                  <option value="booked">Booked</option>
                                </select>

                                <button
                                  type="submit"
                                  className="rounded-lg border border-slate-300 px-3 py-2 font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                  Update
                                </button>
                              </form>
                            </td>
                          </tr>
                        ))}

                        {towerUnits.length === 0 && (
                          <tr>
                            <td
                              colSpan={7}
                              className="px-4 py-8 text-center text-slate-500"
                            >
                              No units found for this tower.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </div>
    </main>
  );
}
