
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function register(formData: FormData) {
  const fullName = String(formData.get("fullName") || "").trim();
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  if (!fullName || !email || password.length < 8) {
    redirect(
      "/register?error=" +
        encodeURIComponent("Enter valid details. Password must contain at least 8 characters.")
    );
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    redirect(`/register?error=${encodeURIComponent(error.message)}`);
  }

  redirect(
    "/login?message=" +
      encodeURIComponent(
        "Registration successful. Verify your email if required, then log in."
      )
  );
}

export async function login(formData: FormData) {
  const email = String(formData.get("email") || "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    redirect(
      "/login?error=" +
        encodeURIComponent("Email and password are required.")
    );
  }

  const supabase = await createClient();

  const { error: loginError } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (loginError) {
    redirect(
      "/login?error=" +
        encodeURIComponent("Invalid email or password.")
    );
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    await supabase.auth.signOut();
    redirect(
      "/login?error=" +
        encodeURIComponent("Unable to verify your account.")
    );
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    redirect(
      "/login?error=" +
        encodeURIComponent(
          "Your user profile was not found. Please contact the administrator."
        )
    );
  }

  if (profile.role === "builder") {
    redirect("/builder/dashboard");
  }

  if (profile.role === "buyer") {
    redirect("/buyer/dashboard");
  }

  await supabase.auth.signOut();

  redirect(
    "/login?error=" +
      encodeURIComponent("Invalid account role. Please contact the administrator.")
  );
}

export async function logout() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}
