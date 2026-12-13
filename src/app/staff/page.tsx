
import { Suspense } from "react";
import { connection } from "next/server";
import { requireRole } from "@/lib/supabase/authorization";
import StaffJobs from "@/components/StaffJobs";

export default function StaffPage() {
  return (
    <Suspense fallback={<main>Loading assigned jobs...</main>}>
      <AssignedJobs />
    </Suspense>
  );
}

async function AssignedJobs() {
  await connection();

  const { supabase, user } = await requireRole(["staff"]);

  const { data: jobs, error } = await supabase
    .from("bookings")
    .select(`
      id,
      service_requested,
      problem_description,
      preferred_date,
      status,
      repair_progress,
      created_at,
      customers (full_name, phone),
      vehicles (registration, make, model)
    `)
    .eq("assigned_to", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <main className="admin-login-page">
        <section className="admin-login-card">
          <h1>My assigned jobs</h1>
          <p>Unable to load jobs. Please try again later.</p>
        </section>
      </main>
    );
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <p className="admin-login-brand">KAPESH AUTO GARAGE</p>
        <h1>My assigned jobs</h1>
        <p>Signed in as: {user.email}</p>

        {jobs && jobs.length > 0 ? (
        <StaffJobs jobs={jobs ?? []} />  
        ) : (
          <p>You have no jobs assigned yet.</p>
        )}

        <form action="/api/auth/logout" method="post">
          <button type="submit">Sign out</button>
        </form>

        <a href="/" className="admin-login-back">
          Back to website
        </a>
      </section>
    </main>
  );
}
