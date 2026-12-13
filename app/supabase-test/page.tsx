export const instant = false;
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";

async function DatabaseCheck() {
  const supabase = await createClient();

  const { error } = await supabase
    .from("projects")
    .select("id")
    .limit(1);

  if (error) {
    return (
      <div className="rounded-xl bg-red-100 p-6 text-red-700">
        <h2 className="text-xl font-bold">Database query failed</h2>
        <p>{error.message}</p>
      </div>
    );
  }

  return (
    <div className="rounded-xl bg-green-100 p-6 text-green-700">
      <h2 className="text-xl font-bold">
        Supabase Connected Successfully!
      </h2>
      <p>PostgreSQL connection is working.</p>
    </div>
  );
}

export default function SupabaseTestPage() {
  return (
    <main className="min-h-screen bg-gray-50 p-10">
      <h1 className="mb-6 text-3xl font-bold">
        BuildEstate Database Test
      </h1>

      <Suspense fallback={<p>Connecting to database...</p>}>
        <DatabaseCheck />
      </Suspense>
    </main>
  );
}
