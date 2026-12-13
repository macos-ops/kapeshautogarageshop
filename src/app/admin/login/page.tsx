
"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const supabase = createClient();
      const loginName = username.trim().toLowerCase();

      // Keep owner email login working.
      // Staff use the internal email created by the staff API.
      const email = loginName.includes("@")
        ? loginName
        : /^[a-z0-9_]{3,30}$/.test(loginName)
          ? `${loginName}@staff.kapesh.internal`
          : "";

      if (!email) {
        throw new Error("Enter a valid email address or staff username.");
      }

      const { error: loginError } =
        await supabase.auth.signInWithPassword({
          email,
          password,
        });

      if (loginError) {
        throw new Error("Invalid username/email or password.");
      }

      // Read the signed-in user's own role.
      const {
  data: { user: signedInUser },
  error: userError,
} = await supabase.auth.getUser();

if (userError || !signedInUser) {
  await supabase.auth.signOut();
  throw new Error("Unable to verify your account. Please try again.");
}

const { data: profile, error: profileError } = await supabase
  .from("profiles")
  .select("role")
  .eq("id", signedInUser.id)
  .maybeSingle();

if (profileError || !profile) {
  await supabase.auth.signOut();
  throw new Error(
    "Your account profile is missing. Please contact the owner."
  );
}

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error(
          "Your account profile is missing. Please contact the owner."
        );
      }

      if (profile.role === "owner") {
        router.replace("/admin");
      } else if (profile.role === "staff") {
        router.replace("/staff");
      } else {
        await supabase.auth.signOut();
        throw new Error("This account does not have an authorized role.");
      }

      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to sign in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="admin-login-page">
      <section className="admin-login-card">
        <p className="admin-login-brand">KAPESH AUTO GARAGE</p>
        <h1>Garage login</h1>
        <p className="admin-login-description">
          Owners and staff can sign in using their email or staff username.
        </p>

        <form onSubmit={handleLogin}>
          <label htmlFor="login-username">Email or staff username</label>
          <input
            id="login-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder="Owner email or mechanic01"
            required
          />

          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />

          {error && (
            <p role="alert" className="admin-login-error">
              {error}
            </p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <a href="/" className="admin-login-back">
          Back to website
        </a>
      </section>
    </main>
  );
}
