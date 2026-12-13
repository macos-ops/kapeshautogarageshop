
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Job = {
  id: string;
  service_requested: string;
  problem_description: string | null;
  preferred_date: string | null;
  status: string;
  repair_progress: string | null;
  created_at: string;
  customers: {
    full_name: string;
    phone: string;
  }[];
  vehicles: {
    registration: string;
    make: string | null;
    model: string | null;
  }[];
};

const progressOptions = [
  { value: "not_started", label: "Not started" },
  { value: "in_progress", label: "In progress" },
  { value: "waiting_for_parts", label: "Waiting for parts" },
  { value: "ready_for_pickup", label: "Ready for pickup" },
  { value: "completed", label: "Completed" },
];

export default function StaffJobs({ jobs }: { jobs: Job[] }) {
  const [progress, setProgress] = useState<Record<string, string>>(
    Object.fromEntries(
      jobs.map((job) => [job.id, job.repair_progress ?? "not_started"])
    )
  );

  const [messages, setMessages] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  async function saveProgress(jobId: string) {
    setSaving(jobId);
    setMessages((old) => ({ ...old, [jobId]: "" }));

    try {
      const supabase = createClient();

      const { error } = await supabase.rpc(
        "update_assigned_job_progress",
        {
          p_booking_id: jobId,
          p_progress: progress[jobId] ?? "not_started",
        }
      );

      if (error) {
        throw error;
      }

      setMessages((old) => ({
        ...old,
        [jobId]: "Progress saved successfully.",
      }));
    } catch {
      setMessages((old) => ({
        ...old,
        [jobId]: "Could not save progress. Please refresh and try again.",
      }));
    } finally {
      setSaving(null);
    }
  }

  return (
    <div>
      {jobs.map((job) => (
        <article
          key={job.id}
          style={{
            border: "1px solid #ddd",
            borderRadius: 10,
            padding: 16,
            marginTop: 16,
          }}
        >
          <h2>{job.service_requested}</h2>

          <p>
            <strong>Customer:</strong>{" "}
            {job.customers?.[0]?.full_name ?? "Unavailable"}
          </p>

          <p>
            <strong>Phone:</strong>{" "}
            {job.customers?.[0]?.phone ?? "Unavailable"}
          </p>

          <p>
            <strong>Vehicle:</strong>{" "}
            {[
              job.vehicles?.[0]?.make,
              job.vehicles?.[0]?.model,
              job.vehicles?.[0]?.registration,
            ]
              .filter(Boolean)
              .join(" ") || "Unavailable"}
          </p>

          <p>
            <strong>Booking status:</strong> {job.status}
          </p>

          <p>
            <strong>Problem:</strong>{" "}
            {job.problem_description || "Not specified"}
          </p>

          <p>
            <strong>Preferred date:</strong>{" "}
            {job.preferred_date || "Not specified"}
          </p>

          <label htmlFor={`progress-${job.id}`}>
            Repair progress
          </label>

          <select
            id={`progress-${job.id}`}
            value={progress[job.id] ?? "not_started"}
            onChange={(event) =>
              setProgress((old) => ({
                ...old,
                [job.id]: event.target.value,
              }))
            }
          >
            {progressOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div style={{ marginTop: 12 }}>
            <button
              type="button"
              onClick={() => saveProgress(job.id)}
              disabled={saving !== null}
            >
              {saving === job.id ? "Saving..." : "Save progress"}
            </button>
          </div>

          {messages[job.id] && (
            <p role="status">{messages[job.id]}</p>
          )}
        </article>
      ))}
    </div>
  );
}
