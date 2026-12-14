
"use client";

import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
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
  X,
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

  const [selectedUnitId, setSelectedUnitId] = useState<string | null>(null);

  const selectedTower = towers.find(
    (tower) => tower.id === selectedTowerId
  );

  const towerUnits = useMemo(() => {
    return units
      .filter((unit) => unit.tower_id === selectedTowerId)
      .sort((a, b) => {
        if (a.floor_number !== b.floor_number) {
          return b.floor_number - a.floor_number;
        }

        return a.unit_number.localeCompare(b.unit_number);
      });
  }, [units, selectedTowerId]);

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

  const formatPrice = (price: number | null) => {
    if (
      price === null ||
      !Number.isFinite(Number(price))
    ) {
      return "Not specified";
    }

    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));
  };

  const statusLabel = (status: Unit["status"]) => {
    switch (status) {
      case "available":
        return "Available";
      case "on_hold":
        return "On Hold";
      case "booked":
        return "Booked";
    }
  };

  const statusStyle = (status: Unit["status"]) => {
    switch (status) {
      case "available":
        return "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100";
      case "on_hold":
        return "border-amber-200 bg-amber-50 text-amber-800";
      case "booked":
        return "border-rose-200 bg-rose-50 text-rose-800";
    }
  };

  const selectedStatusStyle = (status: Unit["status"]) => {
    switch (status) {
      case "available":
        return "bg-emerald-100 text-emerald-800";
      case "on_hold":
        return "bg-amber-100 text-amber-800";
      case "booked":
        return "bg-rose-100 text-rose-800";
    }
  };

  return (
    <div className="space-y-5">

      {/* TOWER SELECTOR */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <Building2 size={20} className="text-blue-700" />
          <h3 className="font-bold text-slate-900">
            Select Tower
          </h3>
        </div>

        <div className="flex flex-wrap gap-3">
          {towers.map((tower) => {
            const isSelected = selectedTowerId === tower.id;

            return (
              <button
                key={tower.id}
                type="button"
                onClick={() => {
                  setSelectedTowerId(tower.id);
                  setSelectedUnitId(null);
                }}
                className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                  isSelected
                    ? "border-blue-700 bg-blue-700 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                }`}
              >
                {tower.name}
                <span className="ml-2 text-xs opacity-80">
                  ({tower.code})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {selectedTower && (
        <>
          {/* TOWER SUMMARY */}
          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-slate-950">
                  {selectedTower.name}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  {selectedTower.total_floors} Floors ·{" "}
                  {selectedTower.units_per_floor} Units per floor
                </p>
              </div>

              <span className="rounded-lg bg-blue-50 px-4 py-2 text-sm font-bold text-blue-700">
                {towerUnits.length} Units
              </span>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl bg-emerald-50 p-3">
                <CheckCircle2
                  size={18}
                  className="text-emerald-700"
                />
                <p className="mt-2 text-xl font-bold text-emerald-800">
                  {counts.available}
                </p>
                <p className="text-xs text-emerald-700">
                  Available
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-3">
                <Clock3 size={18} className="text-amber-700" />
                <p className="mt-2 text-xl font-bold text-amber-800">
                  {counts.onHold}
                </p>
                <p className="text-xs text-amber-700">
                  On Hold
                </p>
              </div>

              <div className="rounded-xl bg-rose-50 p-3">
                <XCircle size={18} className="text-rose-700" />
                <p className="mt-2 text-xl font-bold text-rose-800">
                  {counts.booked}
                </p>
                <p className="text-xs text-rose-700">
                  Booked
                </p>
              </div>
            </div>
          </section>

          {/* INVENTORY GRID */}
          <section className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="mb-4 font-bold text-slate-900">
              Floor-wise Unit Availability
            </h3>

            <div className="mb-5 flex flex-wrap gap-4">
              <span className="flex items-center gap-2 text-xs text-slate-600">
                <span className="h-3 w-3 rounded bg-emerald-500" />
                Available
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-600">
                <span className="h-3 w-3 rounded bg-amber-400" />
                On Hold
              </span>

              <span className="flex items-center gap-2 text-xs text-slate-600">
                <span className="h-3 w-3 rounded bg-rose-500" />
                Booked
              </span>
            </div>

            {towerUnits.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No units generated for this tower yet.
              </p>
            ) : (
              <div className="w-full space-y-5">
                {floors.map((floor) => {
                  const floorUnits = towerUnits.filter(
                    (unit) => unit.floor_number === floor
                  );

                  return (
                    <div
                      key={floor}
                      className="w-full min-w-0 border-b border-slate-100 pb-5 last:border-0"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <h4 className="font-semibold text-slate-800">
                          Floor {floor}
                        </h4>

                        <span className="text-xs text-slate-400">
                          {floorUnits.length} Units
                        </span>
                      </div>

                      {floorUnits.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No units on this floor.
                        </p>
                      ) : (
                        <div className="grid w-full min-w-0 grid-cols-2 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          {floorUnits.map((unit) => (
                            <button
                              key={unit.id}
                              type="button"
                              onClick={() => {
                                setSelectedUnitId(unit.id);
                              }}
                              aria-label={`View ${unit.unit_number}, ${statusLabel(unit.status)}`}
                              aria-haspopup="dialog"
                              className={`w-full min-w-0 rounded-xl border p-3 text-left transition active:scale-[0.98] ${statusStyle(
                                unit.status
                              )} ${
                                selectedUnitId === unit.id
                                  ? "ring-2 ring-blue-600 ring-offset-2"
                                  : ""
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <Home size={17} />

                                {unit.status === "available" ? (
                                  <CheckCircle2 size={15} />
                                ) : unit.status === "on_hold" ? (
                                  <Clock3 size={15} />
                                ) : (
                                  <XCircle size={15} />
                                )}
                              </div>

                              <p className="mt-3 break-words text-sm font-bold">
                                {unit.unit_number}
                              </p>

                              <p className="mt-1 text-xs">
                                {unit.configuration || "Details pending"}
                              </p>

                              <p className="mt-2 text-[11px] font-semibold">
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
            )}
          </section>
        </>
      )}

      {/* MOBILE AND DESKTOP UNIT DETAILS POPUP */}
      {selectedUnit &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[99999] flex items-end justify-center bg-slate-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            onClick={(event) => {
              if (event.target === event.currentTarget) {
                setSelectedUnitId(null);
              }
            }}
          >
            <section
              role="dialog"
              aria-modal="true"
              aria-labelledby="unit-dialog-title"
              className="relative flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:max-w-xl sm:rounded-2xl"
            >
              {/* POPUP HEADER */}
              <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-100 p-5 sm:p-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Selected Unit
                  </p>

                  <h3
                    id="unit-dialog-title"
                    className="mt-1 text-2xl font-extrabold text-slate-950"
                  >
                    {selectedUnit.unit_number}
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    {selectedTower?.name} · Floor{" "}
                    {selectedUnit.floor_number}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${selectedStatusStyle(
                      selectedUnit.status
                    )}`}
                  >
                    {statusLabel(selectedUnit.status)}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedUnitId(null)}
                    aria-label="Close unit details"
                    className="rounded-full bg-slate-100 p-2 text-slate-600 transition hover:bg-slate-200"
                  >
                    <X size={20} />
                  </button>
                </div>
              </div>

              {/* SCROLLABLE UNIT DETAILS */}
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6">
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <Home size={19} className="text-blue-700" />
                    <p className="mt-3 text-xs text-slate-500">
                      Configuration
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {selectedUnit.configuration || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Ruler size={19} className="text-blue-700" />
                    <p className="mt-3 text-xs text-slate-500">
                      Carpet Area
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {selectedUnit.carpet_area
                        ? `${selectedUnit.carpet_area} sq ft`
                        : "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <IndianRupee
                      size={19}
                      className="text-blue-700"
                    />
                    <p className="mt-3 text-xs text-slate-500">
                      Price
                    </p>
                    <p className="mt-1 break-words font-bold text-slate-900">
                      {formatPrice(selectedUnit.price)}
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <Compass size={19} className="text-blue-700" />
                    <p className="mt-3 text-xs text-slate-500">
                      Facing
                    </p>
                    <p className="mt-1 font-bold text-slate-900">
                      {selectedUnit.facing || "Not specified"}
                    </p>
                  </div>
                </div>

                {selectedUnit.price !== null &&
                  selectedUnit.carpet_area !== null &&
                  selectedUnit.carpet_area > 0 && (
                    <div className="mt-3 rounded-xl bg-blue-50 p-4">
                      <p className="text-xs text-blue-700">
                        Price per sq. ft.
                      </p>

                      <p className="mt-1 text-lg font-bold text-blue-900">
                        {formatPrice(
                          selectedUnit.price /
                            selectedUnit.carpet_area
                        )}{" "}
                        / sq ft
                      </p>
                    </div>
                  )}

                {selectedUnit.status === "on_hold" && (
                  <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
                    This unit is currently on hold and cannot be held again.
                  </p>
                )}

                {selectedUnit.status === "booked" && (
                  <p className="mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
                    This unit has already been booked and is unavailable.
                  </p>
                )}
              </div>

              {/* STICKY POPUP ACTIONS */}
              <div className="shrink-0 border-t border-slate-100 bg-white p-4 sm:p-5">
                {selectedUnit.status === "available" && (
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
                      className="w-full rounded-xl bg-blue-700 px-6 py-3.5 font-bold text-white shadow-sm transition hover:bg-blue-800 active:scale-[0.99]"
                    >
                      Hold This Unit
                    </button>

                    <p className="mt-2 text-center text-xs text-slate-500">
                      Maximum 2 active holds per buyer.
                    </p>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedUnitId(null)}
                  className="mt-3 w-full rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Close Details
                </button>
              </div>
            </section>
          </div>,
          document.body
        )}
    </div>
  );
}
