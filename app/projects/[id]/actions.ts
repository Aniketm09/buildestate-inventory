
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

type BookingResult = {
  success?: boolean;
  message?: string;
};

async function verifyBuyer() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (error || !profile || profile.role !== "buyer") {
    redirect("/login?error=Unauthorized+access");
  }

  return { supabase, user };
}

// HOLD AN AVAILABLE UNIT
export async function holdUnit(formData: FormData) {
  const projectId = String(
    formData.get("project_id") || ""
  ).trim();

  const unitId = String(
    formData.get("unit_id") || ""
  ).trim();

  if (!projectId || !unitId) {
    redirect("/buyer/dashboard?error=Invalid+unit+details");
  }

  const { supabase } = await verifyBuyer();

  // Verify that this unit belongs to the selected project
  const { data: unit, error: unitError } = await supabase
    .from("units")
    .select("id, tower_id")
    .eq("id", unitId)
    .single();

  if (unitError || !unit) {
    redirect(
      `/projects/${projectId}?error=Unit+not+found`
    );
  }

  const { data: tower, error: towerError } = await supabase
    .from("towers")
    .select("id")
    .eq("id", unit.tower_id)
    .eq("project_id", projectId)
    .single();

  if (towerError || !tower) {
    redirect(
      `/projects/${projectId}?error=Invalid+project+unit`
    );
  }

  // Call secure PostgreSQL function
  const { data, error } = await supabase.rpc("hold_unit", {
    p_unit_id: unitId,
  });

  if (error) {
    redirect(
      `/projects/${projectId}?error=${encodeURIComponent(
        error.message
      )}`
    );
  }

  const result = data as BookingResult | null;

  if (!result?.success) {
    redirect(
      `/projects/${projectId}?error=${encodeURIComponent(
        result?.message || "Unable to hold this unit."
      )}`
    );
  }

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/buyer/dashboard");
  revalidatePath("/buyer/holds");

  redirect(
    `/projects/${projectId}?success=${encodeURIComponent(
      result.message || "Unit successfully placed on hold."
    )}`
  );
}

// RELEASE BUYER'S OWN HOLD
export async function releaseUnit(formData: FormData) {
  const unitId = String(
    formData.get("unit_id") || ""
  ).trim();

  if (!unitId) {
    redirect("/buyer/holds?error=Invalid+unit");
  }

  const { supabase } = await verifyBuyer();

  // Call secure PostgreSQL function
  const { data, error } = await supabase.rpc("release_unit", {
    p_unit_id: unitId,
  });

  if (error) {
    redirect(
      `/buyer/holds?error=${encodeURIComponent(error.message)}`
    );
  }

  const result = data as BookingResult | null;

  if (!result?.success) {
    redirect(
      `/buyer/holds?error=${encodeURIComponent(
        result?.message || "Unable to release this unit."
      )}`
    );
  }

  revalidatePath("/buyer/holds");
  revalidatePath("/buyer/dashboard");

  redirect(
    `/buyer/holds?success=${encodeURIComponent(
      result.message || "Unit hold released successfully."
    )}`
  );
}
