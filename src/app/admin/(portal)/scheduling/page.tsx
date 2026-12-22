import SchedulingManager from "@/components/SchedulingManager";

export default function SchedulingPage() {
  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">WORKSHOP OPERATIONS</span>
          <h1>Scheduling</h1>
          <p>
            View workshop bookings by date and track mechanic assignments.
          </p>
        </div>
      </div>

      <SchedulingManager />
    </div>
  );
}