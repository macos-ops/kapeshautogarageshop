
import Link from "next/link";
import StaffCreateForm from "@/components/StaffCreateForm";

export default function CreateStaffPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">WORKFORCE MANAGEMENT</p>
          <h1>Create Staff Account</h1>
          <p>
            Create secure login credentials for a new garage mechanic.
          </p>
        </div>

        <Link
          className="admin-primary-action"
          href="/admin/mechanics"
        >
          View Mechanics
        </Link>
      </div>

      <section className="admin-content-section">
        <StaffCreateForm />
      </section>
    </>
  );
}
