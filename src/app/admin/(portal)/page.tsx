
import Link from "next/link";
import GarageOverview from "@/components/GarageOverview";

export default function AdminDashboardPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p>
            Monitor bookings, repairs, customers and daily garage activity.
          </p>
        </div>

        <Link href="/admin/bookings">
          View bookings →
        </Link>
      </div>

      <section className="admin-module-section">
        <GarageOverview />
      </section>
    </>
  );
}
