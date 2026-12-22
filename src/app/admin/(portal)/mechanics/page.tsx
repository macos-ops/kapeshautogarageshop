
import Link from "next/link";
import StaffDirectory from "@/components/StaffDirectory";

export default function MechanicsPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">WORKFORCE MANAGEMENT</p>
          <h1>Mechanics</h1>
          <p>
            View and manage the mechanic accounts registered at your garage.
          </p>
        </div>

        <Link
          className="admin-primary-action"
          href="/admin/mechanics/create"
        >
          + Create Staff Account
        </Link>
      </div>

      <section className="admin-content-section">
        <StaffDirectory />
      </section>
    </>
  );
}
