
import VehicleManager from "@/components/VehicleManager";

export default function AdminVehiclesPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">GARAGE RECORDS</p>
          <h1>Vehicles</h1>
          <p>
            Manage your registered vehicle directory and customer vehicle
            information.
          </p>
        </div>
      </div>

      <section className="admin-module-section">
        <VehicleManager />
      </section>
    </>
  );
}
