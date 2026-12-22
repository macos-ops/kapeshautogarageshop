
"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";

type StaffMember = {
  id: string;
  username: string;
  role: string;
};

export default function StaffManager() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [staffError, setStaffError] = useState("");

  const loadStaff = useCallback(async () => {
    setLoadingStaff(true);
    setStaffError("");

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
      setStaffError(
        error instanceof Error ? error.message : "Could not load staff."
      );
    } finally {
      setLoadingStaff(false);
    }
  }, []);

  useEffect(() => {
    void loadStaff();
  }, [loadStaff]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);

    try {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not create staff account.");
      }

      setSuccess(true);
      setMessage(
        `Staff account "${result.staff.username}" created successfully.`
      );

      setUsername("");
      setPassword("");

      await loadStaff();
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="staff-manager">
      <div className="staff-manager-heading">
        <div>
          <h2>Staff Management</h2>
          <p>Create mechanic accounts and manage your staff directory.</p>
        </div>

        <div className="staff-count">
          <span>{staff.length}</span>
          <small>Staff members</small>
        </div>
      </div>

      <div className="staff-manager-grid">
        <div className="staff-form-card">
          <div className="staff-card-heading">
            <h3>Create staff account</h3>
            <p>Set up login credentials for a new mechanic.</p>
          </div>

          <form onSubmit={handleSubmit} className="staff-create-form">
            <div className="staff-form-field">
              <label htmlFor="staff-username">Username</label>
              <input
                id="staff-username"
                type="text"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="e.g. mechanic02"
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9_]+"
                autoComplete="off"
                required
              />
              <small>Use 3–30 letters, numbers or underscores.</small>
            </div>

            <div className="staff-form-field">
              <label htmlFor="staff-password">Temporary password</label>

              <div className="staff-password-wrapper">
                <input
                  id="staff-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter a secure password"
                  minLength={12}
                  maxLength={72}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="staff-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <small>Password must be at least 12 characters.</small>
            </div>

            {message && (
              <div
                className={`staff-form-message ${
                  success ? "success" : "error"
                }`}
                role="status"
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              className="staff-create-button"
              disabled={loading}
            >
              {loading ? "Creating account..." : "Create staff account"}
            </button>
          </form>
        </div>

        <div className="staff-directory-card">
          <div className="staff-card-heading staff-directory-heading">
            <div>
              <h3>Staff Directory</h3>
              <p>Registered mechanic accounts.</p>
            </div>

            <button
              type="button"
              className="staff-refresh-button"
              onClick={() => void loadStaff()}
              disabled={loadingStaff}
            >
              {loadingStaff ? "Loading..." : "Refresh"}
            </button>
          </div>

          {loadingStaff ? (
            <div className="staff-empty-state">Loading staff directory...</div>
          ) : staffError ? (
            <div className="staff-empty-state staff-error">
              {staffError}
            </div>
          ) : staff.length === 0 ? (
            <div className="staff-empty-state">
              No staff accounts have been created yet.
            </div>
          ) : (
            <div className="staff-directory-list">
              {staff.map((member, index) => (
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
      </div>
    </section>
  );
}
