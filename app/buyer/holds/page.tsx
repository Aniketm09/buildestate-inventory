
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { releaseUnit } from "@/app/projects/[id]/actions";

export const instant = false;

type HoldUnit = {
  id: string;
  unit_number: string;
  floor_number: number;
  configuration: string | null;
  carpet_area: number | null;
  price: number | null;
  facing: string | null;
  held_at: string | null;
  tower_id: string;
};

export default async function MyHoldsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await connection();

  const params = await searchParams;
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

  if (profile?.role !== "buyer") redirect("/login");

  const { data: unitsData, error } = await supabase
    .from("units")
    .select(
      "id, unit_number, floor_number, configuration, carpet_area, price, facing, held_at, tower_id"
    )
    .eq("held_by", user.id)
    .eq("status", "on_hold")
    .order("held_at", { ascending: false });

  if (error) {
    return (
      <main className="min-h-screen bg-gray-50 p-6">
        <p className="text-red-600">Unable to load your holds: {error.message}</p>
      </main>
    );
  }

  const units = (unitsData ?? []) as HoldUnit[];

  const towerIds = [...new Set(units.map((unit) => unit.tower_id))];

  const { data: towers } = towerIds.length
    ? await supabase
        .from("towers")
        .select("id, name, code, project_id")
        .in("id", towerIds)
    : { data: [] };

  const projectIds = [
    ...new Set((towers ?? []).map((tower) => tower.project_id)),
  ];

  const { data: projects } = projectIds.length
    ? await supabase
        .from("projects")
        .select("id, name, city, area")
        .in("id", projectIds)
    : { data: [] };

  const towerMap = new Map(
    (towers ?? []).map((tower) => [tower.id, tower])
  );

  const projectMap = new Map(
    (projects ?? []).map((project) => [project.id, project])
  );

  const formatPrice = (price: number | null) =>
    price == null
      ? "Price not added"
      : new Intl.NumberFormat("en-IN", {
          style: "currency",
          currency: "INR",
          maximumFractionDigits: 0,
        }).format(price);

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/buyer/dashboard"
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              ← Back to Dashboard
            </Link>

            <h1 className="mt-3 text-3xl font-bold text-gray-900">
              My Holds
            </h1>

            <p className="mt-2 text-gray-500">
              View and manage the units you currently hold.
            </p>
          </div>

          <div className="rounded-xl bg-white px-5 py-3 shadow-sm">
            <p className="text-sm text-gray-500">Active Holds</p>
            <p className="text-2xl font-bold text-gray-900">
              {units.length} / 2
            </p>
          </div>
        </div>

        {params.success && (
          <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
            {params.success}
          </div>
        )}

        {params.error && (
          <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            {params.error}
          </div>
        )}

        {units.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-10 text-center shadow-sm">
            <h2 className="text-xl font-semibold text-gray-900">
              You have no active holds
            </h2>
            <p className="mt-2 text-gray-500">
              Browse available projects and hold a unit you like.
            </p>
            <Link
              href="/buyer/dashboard"
              className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
            >
              Browse Projects
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {units.map((unit) => {
              const tower = towerMap.get(unit.tower_id);
              const project = tower
                ? projectMap.get(tower.project_id)
                : null;

              const pricePerSqft =
                unit.price && unit.carpet_area && unit.carpet_area > 0
                  ? Math.round(unit.price / unit.carpet_area)
                  : null;

              return (
                <div
                  key={unit.id}
                  className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-medium text-gray-500">
                        {project?.name ?? "Project"}
                      </p>
                      <h2 className="mt-1 text-2xl font-bold text-gray-900">
                        Unit {unit.unit_number}
                      </h2>
                      <p className="mt-1 text-sm text-gray-500">
                        {tower?.name ?? tower?.code ?? "Tower"} · Floor{" "}
                        {unit.floor_number}
                      </p>
                    </div>

                    <span className="rounded-full bg-yellow-100 px-3 py-1 text-sm font-semibold text-yellow-800">
                      On Hold
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-4">
                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Configuration</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {unit.configuration ?? "Not added"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Carpet Area</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {unit.carpet_area
                          ? `${unit.carpet_area} sq.ft`
                          : "Not added"}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Price</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {formatPrice(unit.price)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-gray-50 p-3">
                      <p className="text-xs text-gray-500">Price / Sq.ft</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {pricePerSqft
                          ? `₹${pricePerSqft.toLocaleString("en-IN")}`
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 text-sm text-gray-500">
                    Facing: {unit.facing ?? "Not added"}
                  </div>

                  {unit.held_at && (
                    <p className="mt-2 text-xs text-gray-400">
                      Held on: {new Date(unit.held_at).toLocaleString("en-IN")}
                    </p>
                  )}

                  <div className="mt-6 flex flex-wrap gap-3">
                    {project && (
                      <Link
                        href={`/projects/${project.id}`}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        View Project
                      </Link>
                    )}

                    <form action={releaseUnit}>
                      <input
                        type="hidden"
                        name="unit_id"
                        value={unit.id}
                      />
                      <button
                        type="submit"
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                      >
                        Release Hold
                      </button>
                    </form>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
