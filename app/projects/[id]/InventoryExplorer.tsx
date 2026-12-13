
"use client";

import { useMemo, useState } from "react";
import { holdUnit } from "./actions";
import {
  Building2,
  Home,
  CheckCircle2,
  Clock3,
  XCircle,
  IndianRupee,
  Ruler,
  Compass,
  Layers3,
  ArrowRight,
  Info,
} from "lucide-react";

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

type Props = {
  projectId: string;
  towers: Tower[];
  units: Unit[];
};

export default function InventoryExplorer({
  projectId,
  towers,
  units,
}: Props) {
  const [selectedTowerId, setSelectedTowerId] = useState(
    towers[0]?.id ?? ""
  );

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(
    null
  );

  const selectedTower = towers.find(
    (tower) => tower.id === selectedTowerId
  );

  const towerUnits = useMemo(
    () =>
      units
        .filter((unit) => unit.tower_id === selectedTowerId)
        .sort((a, b) => {
          if (a.floor_number !== b.floor_number) {
            return b.floor_number - a.floor_number;
          }
          return a.unit_number.localeCompare(b.unit_number);
        }),
    [units, selectedTowerId]
  );

  const floors = useMemo(() => {
    if (!selectedTower) return [];

    return Array.from(
      { length: selectedTower.total_floors },
      (_, index) => selectedTower.total_floors - index
    );
  }, [selectedTower]);

  const selectedUnit = towerUnits.find(
    (unit) => unit.id === selectedUnitId
  );

  const counts = {
    available: towerUnits.filter(
      (unit) => unit.status === "available"
    ).length,
    onHold: towerUnits.filter(
      (unit) => unit.status === "on_hold"
    ).length,
    booked: towerUnits.filter(
      (unit) => unit.status === "booked"
    ).length,
  };

  const towerStatus = (towerId: string) => {
    const list = units.filter((unit) => unit.tower_id === towerId);

    return {
      available: list.filter((u) => u.status === "available").length,
      onHold: list.filter((u) => u.status === "on_hold").length,
      booked: list.filter((u) => u.status === "booked").length,
      total: list.length,
    };
  };

  const formatPrice = (price: number | null) => {
    if (
      price === null ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return "Not specified";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const pricePerSqft = (
    price: number | null,
    area: number | null
  ) => {
    if (
      price === null ||
      area === null ||
      price <= 0 ||
      area <= 0
    ) {
      return "Not available";
    }

    return `₹${Math.round(price / area).toLocaleString("en-IN")} / sq ft`;
  };

  const statusLabel = (status: Unit["status"]) => {
    if (status === "available") return "Available";
    if (status === "on_hold") return "On Hold";
    return "Booked";
  };

  const statusStyle = (status: Unit["status"]) => {
    if (status === "available") {
      return "border-emerald-200 bg-emerald-50 text-emerald-900 hover:border-emerald-400 hover:bg-emerald-100";
    }

    if (status === "on_hold") {
      return "border-amber-200 bg-amber-50 text-amber-900";
    }

    return "border-rose-200 bg-rose-50 text-rose-900";
  };

  const statusIcon = (status: Unit["status"]) => {
    if (status === "available") return <CheckCircle2 size={16} />;
    if (status === "on_hold") return <Clock3 size={16} />;
    return <XCircle size={16} />;
  };

  return (
    <div className="space-y-6">
      {/* TOWER SELECTOR */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Building2 size={20} className="text-blue-700" />
              <h3 className="text-lg font-bold text-slate-950">
                Choose Your Tower
              </h3>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Select a tower to explore its inventory.
            </p>
          </div>
          <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
            {towers.length} Towers
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {towers.map((tower) => {
            const isSelected = selectedTowerId === tower.id;
            const stats = towerStatus(tower.id);

            return (
              <button
                key={tower.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedTowerId(tower.id);
                  setSelectedUnitId(null);
                }}
                className={`rounded-2xl border p-4 text-left transition ${
                  isSelected
                    ? "border-blue-700 bg-blue-700 text-white shadow-lg"
                    : "border-slate-200 bg-white text-slate-900 hover:border-blue-300 hover:bg-blue-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`rounded-xl p-3 ${
                      isSelected
                        ? "bg-white/15 text-white"
                        : "bg-blue-50 text-blue-700"
                    }`}
                  >
                    <Building2 size={23} />
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {tower.code}
                  </span>
                </div>

                <h4 className="mt-4 text-lg font-extrabold">
                  {tower.name}
                </h4>
                <p className={`mt-1 text-xs ${
                  isSelected ? "text-blue-100" : "text-slate-500"
                }`}>
                  {tower.total_floors} Floors · {tower.units_per_floor} Units per floor
                </p>

                <div className="mt-4 flex items-end justify-between">
                  <div>
                    <p className="text-2xl font-extrabold">
                      {stats.total}
                    </p>
                    <p className={`text-xs ${
                      isSelected ? "text-blue-100" : "text-slate-500"
                    }`}>
                      Total units
                    </p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${
                      isSelected ? "text-emerald-200" : "text-emerald-700"
                    }`}>
                      {stats.available} Available
                    </p>
                    <p className={`mt-1 text-xs ${
                      isSelected ? "text-blue-100" : "text-slate-500"
                    }`}>
                      {stats.onHold} On Hold · {stats.booked} Booked
                    </p>
                  </div>
                </div>

                <div className={`mt-4 flex justify-between border-t pt-3 text-xs font-bold ${
                  isSelected
                    ? "border-white/20 text-white"
                    : "border-slate-100 text-blue-700"
                }`}>
                  {isSelected ? "Currently Selected" : "Explore Tower"}
                  <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {selectedTower && (
        <>
          {/* TOWER SUMMARY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-700">
                  Selected Tower
                </p>
                <h3 className="mt-1 text-2xl font-extrabold text-slate-950">
                  {selectedTower.name}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedTower.total_floors} Floors ·{" "}
                  {selectedTower.units_per_floor} Units per floor
                </p>
              </div>
              <div className="rounded-xl bg-slate-100 p-3 text-slate-700">
                <Layers3 size={25} />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 sm:p-4">
                <CheckCircle2 size={19} className="text-emerald-700" />
                <p className="mt-2 text-2xl font-extrabold text-emerald-800">
                  {counts.available}
                </p>
                <p className="text-xs text-emerald-700">Available</p>
              </div>

              <div className="rounded-xl bg-amber-50 p-3 sm:p-4">
                <Clock3 size={19} className="text-amber-700" />
                <p className="mt-2 text-2xl font-extrabold text-amber-800">
                  {counts.onHold}
                </p>
                <p className="text-xs text-amber-700">On Hold</p>
              </div>

              <div className="rounded-xl bg-rose-50 p-3 sm:p-4">
                <XCircle size={19} className="text-rose-700" />
                <p className="mt-2 text-2xl font-extrabold text-rose-800">
                  {counts.booked}
                </p>
                <p className="text-xs text-rose-700">Booked</p>
              </div>
            </div>
          </section>

          {/* TWO COLUMN INVENTORY AND DETAILS */}
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
            {/* LEFT: FLOOR INVENTORY */}
            <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950">
                    Floor-wise Availability
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Select a unit to see its details.
                  </p>
                </div>
                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-bold text-slate-600">
                  {towerUnits.length} Units
                </span>
              </div>

              {/* LEGEND */}
              <div className="mt-5 flex flex-wrap gap-4 rounded-xl bg-slate-50 p-3">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-sm bg-emerald-500" />
                  Available
                </span>
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-sm bg-amber-400" />
                  On Hold
                </span>
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-600">
                  <span className="h-3 w-3 rounded-sm bg-rose-500" />
                  Booked
                </span>
              </div>

              <div className="mt-6 space-y-5">
                {floors.map((floor) => {
                  const floorUnits = towerUnits
                    .filter((unit) => unit.floor_number === floor)
                    .sort((a, b) =>
                      a.unit_number.localeCompare(b.unit_number)
                    );

                  return (
                    <div
                      key={floor}
                      className="rounded-xl border border-slate-100 p-3 sm:p-4"
                    >
                      <div className="mb-4 flex items-center justify-between">
                        <div>
                          <h4 className="font-extrabold text-slate-900">
                            Floor {floor}
                          </h4>
                          <p className="mt-0.5 text-xs text-slate-400">
                            {floorUnits.length} Units
                          </p>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-600">
                          Floor {floor}
                        </span>
                      </div>

                      {floorUnits.length === 0 ? (
                        <p className="rounded-lg bg-slate-50 p-4 text-center text-xs text-slate-400">
                          No units generated for this floor.
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                          {floorUnits.map((unit) => (
                            <button
                              key={unit.id}
                              type="button"
                              aria-pressed={selectedUnitId === unit.id}
                              onClick={() => setSelectedUnitId(unit.id)}
                              className={`min-w-0 rounded-xl border p-3 text-left transition ${
                                statusStyle(unit.status)
                              } ${
                                selectedUnitId === unit.id
                                  ? "ring-2 ring-blue-600 ring-offset-2"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <Home size={16} />
                                {statusIcon(unit.status)}
                              </div>
                              <p className="mt-3 break-all text-sm font-extrabold">
                                {unit.unit_number}
                              </p>
                              <p className="mt-1 truncate text-xs opacity-80">
                                {unit.configuration || "Details pending"}
                              </p>
                              <p className="mt-2 text-[11px] font-bold">
                                {statusLabel(unit.status)}
                              </p>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>

            {/* RIGHT: STICKY UNIT DETAILS */}
            <aside className="min-w-0 lg:sticky lg:top-24">
              {!selectedUnit ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center shadow-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-700">
                    <Home size={27} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">
                    Select a Unit
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    Click any unit from the inventory to view its
                    configuration, area, price and availability here.
                  </p>
                  <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-500">
                    <Info size={15} className="mr-1 inline" />
                    Unit details will appear in this panel.
                  </div>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-blue-200 bg-white shadow-lg shadow-blue-900/5">
                  <div className="bg-gradient-to-br from-blue-800 to-blue-950 p-5 text-white">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold uppercase tracking-widest text-blue-200">
                        Selected Unit
                      </p>
                      <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        selectedUnit.status === "available"
                          ? "bg-emerald-400/20 text-emerald-100"
                          : selectedUnit.status === "on_hold"
                            ? "bg-amber-400/20 text-amber-100"
                            : "bg-rose-400/20 text-rose-100"
                      }`}>
                        {statusLabel(selectedUnit.status)}
                      </span>
                    </div>

                    <h3 className="mt-3 text-3xl font-extrabold">
                      {selectedUnit.unit_number}
                    </h3>
                    <p className="mt-1 text-sm text-blue-200">
                      {selectedTower.name} · Floor {selectedUnit.floor_number}
                    </p>
                  </div>

                  <div className="p-5">
                    <h4 className="mb-4 text-sm font-extrabold text-slate-900">
                      Property Information
                    </h4>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                          <Home size={19} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">
                            Configuration
                          </p>
                          <p className="font-bold text-slate-900">
                            {selectedUnit.configuration || "Not specified"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                          <Ruler size={19} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">
                            Carpet Area
                          </p>
                          <p className="font-bold text-slate-900">
                            {selectedUnit.carpet_area
                              ? `${selectedUnit.carpet_area} sq ft`
                              : "Not specified"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2.5 text-blue-700">
                          <Compass size={19} />
                        </div>
                        <div>
                          <p className="text-xs text-slate-500">Facing</p>
                          <p className="font-bold text-slate-900">
                            {selectedUnit.facing || "Not specified"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold text-slate-500">
                        Unit Price
                      </p>
                      <p className="mt-1 text-2xl font-extrabold text-slate-950">
                        {formatPrice(selectedUnit.price)}
                      </p>
                      <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3">
                        <span className="text-xs text-slate-500">
                          Price per sq. ft.
                        </span>
                        <span className="text-sm font-bold text-blue-800">
                          {pricePerSqft(
                            selectedUnit.price,
                            selectedUnit.carpet_area
                          )}
                        </span>
                      </div>
                    </div>

                    {selectedUnit.status === "available" && (
                      <div className="mt-5">
                        <div className="mb-3 flex items-start gap-2 text-xs leading-5 text-emerald-800">
                          <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                          <p>
                            This unit is available. You can place it on
                            hold. Maximum 2 active holds per buyer.
                          </p>
                        </div>

                        <form action={holdUnit}>
                          <input
                            type="hidden"
                            name="project_id"
                            value={projectId}
                          />
                          <input
                            type="hidden"
                            name="unit_id"
                            value={selectedUnit.id}
                          />
                          <button
                            type="submit"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                          >
                            Hold This Unit
                            <ArrowRight size={17} />
                          </button>
                        </form>
                      </div>
                    )}

                    {selectedUnit.status === "on_hold" && (
                      <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                        <div className="flex items-start gap-2 text-amber-800">
                          <Clock3 size={19} className="mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-bold">
                              Currently On Hold
                            </p>
                            <p className="mt-1 text-xs leading-5">
                              This unit cannot be held again while its
                              current hold is active.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedUnit.status === "booked" && (
                      <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4">
                        <div className="flex items-start gap-2 text-rose-800">
                          <XCircle size={19} className="mt-0.5 shrink-0" />
                          <div>
                            <p className="text-sm font-bold">
                              Already Booked
                            </p>
                            <p className="mt-1 text-xs leading-5">
                              This unit is no longer available for a
                              hold request.
                            </p>
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="mt-4 text-xs leading-5 text-slate-400">
                      Availability may change when another buyer places
                      a hold or the builder updates the booking status.
                    </p>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </>
      )}
    </div>
  );
}
