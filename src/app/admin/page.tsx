
import { connection } from "next/server";
import { Suspense } from "react";
import { requireRole } from "@/lib/supabase/authorization";
import StaffManager from "@/components/StaffManager";
import BookingManager from "@/components/BookingManager";

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-dashboard">
          <p>Loading owner dashboard...</p>
        </main>
      }
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  await connection();

  const { user } = await requireRole(["owner"]);

  return (
    <main className="admin-dashboard">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-brand">KAPESH AUTO GARAGE</p>
          <h1>Owner Dashboard</h1>
          <p className="dashboard-subtitle">
            Manage your garage, staff and customer bookings.
          </p>
        </div>

        <div className="dashboard-account">
          <span className="owner-badge">OWNER</span>
          <span>{user.email}</span>
        </div>
      </header>

      <nav className="dashboard-nav">
        <a href="#overview">Overview</a>
        <a href="#staff-management">Staff Management</a>
        <a href="#booking-management">Booking Management</a>
      </nav>

      <section id="overview" className="dashboard-section">
        <h2>Garage Overview</h2>
        <p>
          Monitor your garage activity and manage daily operations.
        </p>

        <div className="dashboard-overview-placeholder">
          <p>
            Your booking statistics are available in Booking Management.
            We'll build a dedicated live overview in the next step.
          </p>
        </div>
      </section>

      <section id="staff-management" className="dashboard-section">
        <h2>Staff Management</h2>
        <p>Create and manage mechanic accounts.</p>
        <StaffManager />
      </section>

      <section id="booking-management" className="dashboard-section">
        <h2>Booking Management</h2>
        <p>View bookings, assign mechanics and monitor repair progress.</p>
        <BookingManager />
      </section>

      <footer className="dashboard-footer">
        <a href="/" className="dashboard-back">
          Back to website
        </a>

        <form action="/api/auth/logout" method="post">
          <button type="submit">Sign out</button>
        </form>
      </footer>
    </main>
  );
}
