export const instant = false;
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function SupabaseStatus() {
  try {
    const supabase = await createClient();

    const { error } = await supabase
      .from("projects")
      .select("id")
      .limit(1);

    if (error) {
      return (
        <div className="rounded-lg bg-red-50 p-5 text-red-700">
          <h2 className="font-bold">Database query failed</h2>
          <p>{error.message}</p>
        </div>
      );
    }

    return (
      <div className="rounded-lg bg-green-50 p-5 text-green-700">
        <h2 className="text-xl font-bold">
          Supabase Connected Successfully!
        </h2>
        <p>PostgreSQL connection and query successful.</p>
      </div>
    );
  } catch (error) {
    return (
      <div className="rounded-lg bg-red-50 p-5 text-red-700">
        {error instanceof Error
          ? error.message
          : "Unknown connection error"}
      </div>
    );
  }
}

export default function SupabaseTestPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-10">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        BuildEstate Database Test
      </h1>

      <Suspense
        fallback={
          <p className="rounded-lg bg-white p-5">
            Connecting to PostgreSQL...
          </p>
        }
      >
        <SupabaseStatus />
      </Suspense>
    </main>
  );
}
