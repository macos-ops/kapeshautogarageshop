
"use client";

import { useCallback, useEffect, useState } from "react";

type StaffMember = {
  id: string;
  username: string;
  role: string;
};

export default function StaffDirectory() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadStaff = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/staff", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load staff.");
      }

      setStaff(result.staff ?? []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Could not load staff."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  return (
    <section className="staff-manager">
      <div className="staff-manager-heading">
        <div>
          <h2>Mechanics Directory</h2>
          <p>View registered staff accounts at your garage.</p>
        </div>

        <div className="staff-count">
          <span>{staff.length}</span>
          <small>Staff members</small>
        </div>
      </div>

      <div className="staff-directory-card">
        <div className="staff-card-heading staff-directory-heading">
          <div>
            <h3>Registered Mechanics</h3>
            <p>Staff accounts currently registered in the system.</p>
          </div>

          <button
            type="button"
            className="staff-refresh-button"
            onClick={() => void loadStaff()}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="staff-empty-state">
            Loading staff directory...
          </div>
        ) : error ? (
          <div className="staff-empty-state staff-error">{error}</div>
        ) : staff.length === 0 ? (
          <div className="staff-empty-state">
            No staff accounts have been created yet.
          </div>
        ) : (
          <div className="staff-directory-list">
            {staff.map((member) => (
              <div className="staff-directory-item" key={member.id}>
                <div className="staff-avatar">
                  {member.username.charAt(0).toUpperCase()}
                </div>

                <div className="staff-member-details">
                  <strong>{member.username}</strong>
                  <span>Mechanic · Staff account</span>
                </div>

                <span className="staff-role-badge">Staff</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
