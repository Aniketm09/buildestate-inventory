
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createProject(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  // Verify builder role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || profile.role !== "builder") {
    redirect("/buyer/dashboard");
  }

  // Read form values
  const name = String(formData.get("name") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const area = String(formData.get("area") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const possessionDate = String(
    formData.get("possession_date") || ""
  ).trim();
  const coverImage = String(
    formData.get("cover_image") || ""
  ).trim();

  // Validate required fields
  if (
    !name ||
    !city ||
    !area ||
    !description ||
    !possessionDate
  ) {
    redirect(
      "/builder/projects/new?error=Please+fill+all+required+fields"
    );
  }

  // Insert project
  const { data: project, error } = await supabase
    .from("projects")
    .insert({
      name,
      city,
      area,
      description,
      possession_date: possessionDate,
      cover_image: coverImage || null,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error || !project) {
    redirect(
      `/builder/projects/new?error=${encodeURIComponent(
        error?.message || "Project creation failed"
      )}`
    );
  }

  revalidatePath("/builder/dashboard");

  redirect("/builder/dashboard?created=1");
}
