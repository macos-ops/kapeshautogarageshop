
import CustomerManager from "@/components/CustomerManager";

export default function AdminCustomersPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">CUSTOMER MANAGEMENT</p>
          <h1>Customers</h1>
          <p>
            View customer records, contact information, registered vehicles
            and service history.
          </p>
        </div>
      </div>

      <section className="admin-module-section">
        <CustomerManager />
      </section>
    </>
  );
}
