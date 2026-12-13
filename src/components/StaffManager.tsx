
"use client";

import { useState, type FormEvent } from "react";

export default function StaffManager() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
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
    <section style={{ marginTop: 28 }}>
      <h2>Create staff account</h2>

      <p>
        Create a login for a mechanic. Give the username and password to the
        staff member privately.
      </p>

      <form
        onSubmit={handleSubmit}
        style={{
          display: "grid",
          gap: 14,
          maxWidth: 420,
          marginTop: 16,
        }}
      >
        <label>
          Staff username
          <input
            type="text"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            minLength={3}
            maxLength={30}
            pattern="[A-Za-z0-9_]+"
            autoComplete="off"
            placeholder="e.g. mechanic01"
            required
          />
          <small>Use 3–30 letters, numbers, or underscores.</small>
        </label>

        <label>
          Temporary password
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            minLength={12}
            maxLength={72}
            autoComplete="new-password"
            placeholder="At least 12 characters"
            required
          />
          <small>Use a unique password and share it privately.</small>
        </label>

        {message && (
          <p
            role="status"
            style={{
              color: success ? "green" : "crimson",
              overflowWrap: "anywhere",
            }}
          >
            {message}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create staff account"}
        </button>
      </form>
    </section>
  );
}
