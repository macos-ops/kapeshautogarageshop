
"use client";

import { useState, type FormEvent } from "react";

export default function StaffCreateForm() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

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
      setShowPassword(false);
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
          <h2>Create Staff Account</h2>
          <p>Register a new mechanic and provide their login credentials.</p>
        </div>
      </div>

      <div className="staff-manager-grid">
        <div className="staff-form-card">
          <div className="staff-card-heading">
            <h3>New Mechanic Account</h3>
            <p>Set up secure login credentials for a new mechanic.</p>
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
      </div>
    </section>
  );
}
