
import WorkOrderManager from "@/components/WorkOrderManager";

export default function WorkOrdersPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">WORKSHOP OPERATIONS</p>
          <h1>Work Orders</h1>
          <p>
            Track repair jobs, mechanic assignments and workshop progress.
          </p>
        </div>
      </div>

      <section className="admin-module-section">
        <WorkOrderManager />
      </section>
    </>
  );
}
