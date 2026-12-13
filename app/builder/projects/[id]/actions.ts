
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

type UnitStatus = "available" | "on_hold" | "booked";

function getProjectPath(projectId: string) {
  return `/builder/projects/${projectId}`;
}

// VERIFY BUILDER AND PROJECT OWNERSHIP
async function verifyBuilder(projectId: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "builder") {
    redirect("/buyer/dashboard");
  }

  const { data: project, error: projectError } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("created_by", user.id)
    .single();

  if (projectError || !project) {
    redirect("/builder/dashboard?error=Project+not+found");
  }

  return { supabase, user };
}

// VERIFY THAT THE TOWER BELONGS TO THE PROJECT
async function verifyTower(
  supabase: Awaited<ReturnType<typeof createClient>>,
  projectId: string,
  towerId: string
) {
  const { data: tower, error } = await supabase
    .from("towers")
    .select("id")
    .eq("id", towerId)
    .eq("project_id", projectId)
    .single();

  if (error || !tower) {
    redirect(
      `${getProjectPath(projectId)}?error=Invalid+project+tower`
    );
  }
}

// 1. CREATE TOWER AND GENERATE UNITS
export async function createTower(formData: FormData) {
  const projectId = String(formData.get("project_id") || "").trim();

  if (!projectId) {
    redirect("/builder/dashboard?error=Invalid+project");
  }

  const { supabase } = await verifyBuilder(projectId);

  const name = String(formData.get("name") || "").trim();
  const code = String(formData.get("code") || "")
    .trim()
    .toUpperCase();

  const totalFloors = Number(formData.get("total_floors"));
  const unitsPerFloor = Number(formData.get("units_per_floor"));

  if (
    !name ||
    !code ||
    !Number.isInteger(totalFloors) ||
    !Number.isInteger(unitsPerFloor) ||
    totalFloors < 1 ||
    totalFloors > 100 ||
    unitsPerFloor < 1 ||
    unitsPerFloor > 50
  ) {
    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        "Please enter valid tower details."
      )}`
    );
  }

  const { data: existingTower } = await supabase
    .from("towers")
    .select("id")
    .eq("project_id", projectId)
    .eq("code", code)
    .maybeSingle();

  if (existingTower) {
    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        "Tower code already exists."
      )}`
    );
  }

  const { data: tower, error: towerError } = await supabase
    .from("towers")
    .insert({
      project_id: projectId,
      name,
      code,
      total_floors: totalFloors,
      units_per_floor: unitsPerFloor,
    })
    .select("id")
    .single();

  if (towerError || !tower) {
    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        towerError?.message || "Tower creation failed."
      )}`
    );
  }

  const units = [];

  for (let floor = 1; floor <= totalFloors; floor++) {
    for (let unit = 1; unit <= unitsPerFloor; unit++) {
      units.push({
        tower_id: tower.id,
        unit_number: `${code}-${floor}${String(unit).padStart(2, "0")}`,
        floor_number: floor,
        status: "available" as UnitStatus,
        held_by: null,
        held_at: null,
      });
    }
  }

  const { error: unitsError } = await supabase
    .from("units")
    .insert(units);

  if (unitsError) {
    await supabase
      .from("towers")
      .delete()
      .eq("id", tower.id);

    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        unitsError.message
      )}`
    );
  }

  revalidatePath("/builder/dashboard");
  revalidatePath(getProjectPath(projectId));

  redirect(`${getProjectPath(projectId)}?success=tower-created`);
}

// 2. UPDATE UNIT PROPERTY DETAILS
export async function updateUnit(formData: FormData) {
  const projectId = String(formData.get("project_id") || "").trim();
  const towerId = String(formData.get("tower_id") || "").trim();
  const unitId = String(formData.get("unit_id") || "").trim();

  if (!projectId || !towerId || !unitId) {
    redirect("/builder/dashboard?error=Invalid+unit+details");
  }

  const { supabase } = await verifyBuilder(projectId);

  await verifyTower(supabase, projectId, towerId);

  const configuration = String(
    formData.get("configuration") || ""
  ).trim();

  const carpetArea = Number(formData.get("carpet_area"));
  const price = Number(formData.get("price"));
  const facing = String(formData.get("facing") || "").trim();

  if (
    !["1 BHK", "2 BHK", "3 BHK"].includes(configuration) ||
    !Number.isFinite(carpetArea) ||
    carpetArea <= 0 ||
    !Number.isFinite(price) ||
    price <= 0 ||
    !["East", "West", "North", "South"].includes(facing)
  ) {
    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        "Please enter valid unit details."
      )}`
    );
  }

  const { error } = await supabase
    .from("units")
    .update({
      configuration,
      carpet_area: carpetArea,
      price,
      facing,
    })
    .eq("id", unitId)
    .eq("tower_id", towerId);

  if (error) {
    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  revalidatePath(getProjectPath(projectId));

  redirect(`${getProjectPath(projectId)}?success=unit-updated`);
}

// 3. UPDATE UNIT STATUS
export async function updateUnitStatus(formData: FormData) {
  const projectId = String(formData.get("project_id") || "").trim();
  const towerId = String(formData.get("tower_id") || "").trim();
  const unitId = String(formData.get("unit_id") || "").trim();

  const status = String(
    formData.get("status") || ""
  ) as UnitStatus;

  if (!projectId || !towerId || !unitId) {
    redirect("/builder/dashboard?error=Invalid+unit+details");
  }

  const { supabase, user } = await verifyBuilder(projectId);

  await verifyTower(supabase, projectId, towerId);

  const allowedStatuses: UnitStatus[] = [
    "available",
    "on_hold",
    "booked",
  ];

  if (!allowedStatuses.includes(status)) {
    redirect(
      `${getProjectPath(projectId)}?error=Invalid+unit+status`
    );
  }

  // Find the unit
  const { data: unit, error: unitError } = await supabase
    .from("units")
    .select("id, status")
    .eq("id", unitId)
    .eq("tower_id", towerId)
    .single();

  if (unitError || !unit) {
    redirect(
      `${getProjectPath(projectId)}?error=Unit+not+found`
    );
  }

  // On Hold requires held_by and held_at.
  // Available and Booked require both values to be NULL.
  const now = new Date().toISOString();

  const updateData =
    status === "on_hold"
      ? {
          status: "on_hold" as UnitStatus,
          held_by: user.id,
          held_at: now,
          updated_at: now,
        }
      : {
          status,
          held_by: null,
          held_at: null,
          updated_at: now,
        };

  const { error: updateError } = await supabase
    .from("units")
    .update(updateData)
    .eq("id", unitId)
    .eq("tower_id", towerId);

  if (updateError) {
    console.error(
      "Unit status update error:",
      updateError.message
    );

    redirect(
      `${getProjectPath(projectId)}?error=${encodeURIComponent(
        updateError.message
      )}`
    );
  }

  // Save status history
  if (unit.status !== status) {
    const { error: historyError } = await supabase
      .from("unit_status_history")
      .insert({
        unit_id: unitId,
        changed_by: user.id,
        old_status: unit.status,
        new_status: status,
      });

    if (historyError) {
      console.error(
        "Unit status history error:",
        historyError.message
      );
    }
  }

  revalidatePath(getProjectPath(projectId));
  revalidatePath("/builder/dashboard");

  redirect(`${getProjectPath(projectId)}?success=status-updated`);
}
