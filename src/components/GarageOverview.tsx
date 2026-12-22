
"use client";

import { useCallback, useEffect, useState } from "react";

type Statistics = {
  totalCustomers: number;
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  activeRepairs: number;
  readyForPickup: number;
  completedRepairs: number;
};

type Relation<T> = T | T[] | null;

type Customer = {
  full_name: string;
  phone: string;
};

type Vehicle = {
  registration: string;
  make: string | null;
  model: string | null;
};

type RecentBooking = {
  id: string;
  service_requested: string;
  status: string;
  repair_progress: string;
  created_at: string;
  customers: Relation<Customer>;
  vehicles: Relation<Vehicle>;
};

type OverviewData = {
  statistics: Statistics;
  recentBookings: RecentBooking[];
};

const emptyStatistics: Statistics = {
  totalCustomers: 0,
  totalBookings: 0,
  pendingBookings: 0,
  confirmedBookings: 0,
  activeRepairs: 0,
  readyForPickup: 0,
  completedRepairs: 0,
};

function first<T>(value: Relation<T>): T | null {
  return Array.isArray(value) ? value[0] ?? null : value;
}

function readable(value: string | null | undefined) {
  if (!value) return "Not available";

  return value
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function statusColor(status: string) {
  switch (status) {
    case "completed":
    case "ready_for_pickup":
      return "success";

    case "pending":
    case "waiting_for_parts":
      return "warning";

    case "cancelled":
      return "danger";

    default:
      return "info";
  }
}

export default function GarageOverview() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const loadOverview = useCallback(async (manualRefresh = false) => {
    if (manualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch("/api/admin/overview", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || "Could not load garage overview."
        );
      }

      setData(result);
      setLastUpdated(
        new Date().toLocaleTimeString("en-KE", {
          hour: "2-digit",
          minute: "2-digit",
        })
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading the overview."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const statistics = data?.statistics ?? emptyStatistics;

  const cards = [
    { label: "Total Customers", value: statistics.totalCustomers },
    { label: "Total Bookings", value: statistics.totalBookings },
    { label: "Pending Bookings", value: statistics.pendingBookings },
    { label: "Confirmed Bookings", value: statistics.confirmedBookings },
    { label: "Active Repairs", value: statistics.activeRepairs },
    { label: "Ready for Pickup", value: statistics.readyForPickup },
    { label: "Completed Repairs", value: statistics.completedRepairs },
  ];

  return (
    <section className="garage-overview">
      <div className="overview-heading">
        <div>
          <h2>Garage Performance</h2>
          <p>
            A live summary of your garage operations and customer activity.
          </p>
          <span className="overview-last-updated">
            {lastUpdated
              ? `Last updated at ${lastUpdated}`
              : "Loading latest information..."}
          </span>
        </div>

        <button
          type="button"
          className="overview-refresh"
          onClick={() => loadOverview(true)}
          disabled={loading || refreshing}
        >
          {refreshing ? "Refreshing..." : "Refresh data"}
        </button>
      </div>

      {error && (
        <div className="overview-error">
          {error}
          <button type="button" onClick={() => loadOverview()}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="overview-loading">
          Loading garage statistics...
        </div>
      ) : (
        <>
          <div className="overview-stats-grid">
            {cards.map((card, index) => (
              <div
                className="overview-stat-card"
                key={card.label}
                style={{ "--card-order": index } as React.CSSProperties}
              >
                <span className="overview-stat-accent" />
                <div className="overview-stat-top">
                  <span>{card.label}</span>
                </div>
                <strong>{card.value.toLocaleString()}</strong>
              </div>
            ))}
          </div>

          <div className="overview-recent-section">
            <div className="overview-recent-heading">
              <div>
                <h3>Recent Bookings</h3>
                <p>Latest customer booking activity.</p>
              </div>

              <span className="overview-record-count">
                {data?.recentBookings.length ?? 0} records
              </span>
            </div>

            {!data?.recentBookings.length ? (
              <div className="overview-empty">
                No bookings have been recorded yet.
              </div>
            ) : (
              <div className="overview-table-wrapper">
                <table className="overview-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Service</th>
                      <th>Booking Status</th>
                      <th>Repair Progress</th>
                      <th>Date</th>
                    </tr>
                  </thead>

                  <tbody>
                    {data.recentBookings.map((booking) => {
                      const customer = first(booking.customers);
                      const vehicle = first(booking.vehicles);

                      return (
                        <tr key={booking.id}>
                          <td>
                            <strong>
                              {customer?.full_name || "Unknown customer"}
                            </strong>
                            <small>
                              {customer?.phone || "No phone"}
                            </small>
                          </td>

                          <td>
                            <strong>
                              {vehicle?.registration || "No vehicle"}
                            </strong>
                            <small>
                              {[vehicle?.make, vehicle?.model]
                                .filter(Boolean)
                                .join(" ") || "Vehicle details unavailable"}
                            </small>
                          </td>

                          <td>{booking.service_requested}</td>

                          <td>
                            <span
                              className={`overview-status ${statusColor(
                                booking.status
                              )}`}
                            >
                              {readable(booking.status)}
                            </span>
                          </td>

                          <td>
                            <span
                              className={`overview-status ${statusColor(
                                booking.repair_progress
                              )}`}
                            >
                              {readable(booking.repair_progress)}
                            </span>
                          </td>

                          <td>{formatDate(booking.created_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
