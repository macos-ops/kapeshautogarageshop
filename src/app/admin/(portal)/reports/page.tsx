
import ReportsManager from "@/components/ReportsManager";

export default function ReportsPage() {
  return (
    <div>
      <div className="admin-page-heading">
        <div>
          <span className="admin-eyebrow">BUSINESS INTELLIGENCE</span>
          <h1>Reports</h1>
          <p>
            Monitor garage performance, service demand and workshop activity.
          </p>
        </div>
      </div>

      <ReportsManager />
    </div>
  );
}
