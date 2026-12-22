
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Customer = {
  full_name: string;
  phone: string;
};

type Vehicle = {
  registration: string;
  make: string | null;
  model: string | null;
};

type Staff = {
  id: string;
  username: string;
};

type Booking = {
  id: string;
  customer_id?: string;
  vehicle_id?: string;
  service_requested: string;
  problem_description: string | null;
  preferred_date: string | null;
  status: string;
  repair_progress: string | null;
  created_at: string;
  assigned_to: string | null;
  customers: Customer[] | Customer | null;
  vehicles: Vehicle[] | Vehicle | null;
};

type DateRange = "all" | "7" | "30" | "custom";

function getRelation<T>(value: T[] | T | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function formatDate(value: string | null): string {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getDateInputValue(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getStatusLabel(value: string | null): string {
  if (!value) return "Not started";

  return value.replaceAll("_", " ");
}

function escapeCsv(value: unknown): string {
  const text = String(value ?? "");
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(bookings: Booking[], staff: Staff[]) {
  const headers = [
    "Booking ID",
    "Customer",
    "Phone",
    "Vehicle Registration",
    "Vehicle",
    "Service Requested",
    "Booking Status",
    "Repair Progress",
    "Mechanic",
    "Preferred Date",
    "Booking Created",
  ];

  const rows = bookings.map((booking) => {
    const customer = getRelation(booking.customers);
    const vehicle = getRelation(booking.vehicles);

    const mechanic = booking.assigned_to
      ? staff.find((person) => person.id === booking.assigned_to)
          ?.username ?? "Assigned mechanic"
      : "Unassigned";

    return [
      booking.id,
      customer?.full_name ?? "Unknown customer",
      customer?.phone ?? "",
      vehicle?.registration ?? "",
      [vehicle?.make, vehicle?.model].filter(Boolean).join(" "),
      booking.service_requested,
      booking.status,
      booking.repair_progress ?? "not_started",
      mechanic,
      booking.preferred_date ?? "",
      booking.created_at,
    ];
  });

  const csv = [
    headers.map(escapeCsv).join(","),
    ...rows.map((row) => row.map(escapeCsv).join(",")),
  ].join("\n");

  const blob = new Blob(["\uFEFF" + csv], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `kapesh-garage-booking-report-${getDateInputValue(
    new Date()
  )}.csv`;

  document.body.appendChild(link);
  link.click();
  link.remove();

  URL.revokeObjectURL(url);
}

export default function ReportsManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [dateRange, setDateRange] = useState<DateRange>("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not load report data."
        );
      }

      setBookings(data.bookings ?? []);
      setStaff(data.staff ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load report data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  const filteredBookings = useMemo(() => {
    const now = new Date();
    const today = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate()
    );

    let from: Date | null = null;
    let to: Date | null = null;

    if (dateRange === "7") {
      from = new Date(today);
      from.setDate(from.getDate() - 6);
      to = new Date(today);
      to.setHours(23, 59, 59, 999);
    } else if (dateRange === "30") {
      from = new Date(today);
      from.setDate(from.getDate() - 29);
      to = new Date(today);
      to.setHours(23, 59, 59, 999);
    } else if (dateRange === "custom") {
      if (startDate) {
        const [year, month, day] = startDate.split("-").map(Number);
        from = new Date(year, month - 1, day);
      }

      if (endDate) {
        const [year, month, day] = endDate.split("-").map(Number);
        to = new Date(year, month - 1, day, 23, 59, 59, 999);
      }
    }

    return bookings.filter((booking) => {
      const created = new Date(booking.created_at);

      if (Number.isNaN(created.getTime())) return false;
      if (from && created < from) return false;
      if (to && created > to) return false;

      return true;
    });
  }, [bookings, dateRange, startDate, endDate]);

  const statistics = useMemo(() => {
    const total = filteredBookings.length;

    const countStatus = (status: string) =>
      filteredBookings.filter((booking) => booking.status === status)
        .length;

    const countProgress = (progress: string) =>
      filteredBookings.filter(
        (booking) => (booking.repair_progress ?? "not_started") === progress
      ).length;

    return {
      total,
      pending: countStatus("pending"),
      confirmed: countStatus("confirmed"),
      completed: countStatus("completed"),
      cancelled: countStatus("cancelled"),
      notStarted: countProgress("not_started"),
      inProgress: countProgress("in_progress"),
      waitingForParts: countProgress("waiting_for_parts"),
      readyForPickup: countProgress("ready_for_pickup"),
      repairCompleted: countProgress("completed"),
      assigned: filteredBookings.filter(
        (booking) => Boolean(booking.assigned_to)
      ).length,
      unassigned: filteredBookings.filter(
        (booking) => !booking.assigned_to
      ).length,
    };
  }, [filteredBookings]);

  const serviceBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};

    for (const booking of filteredBookings) {
      const service = booking.service_requested?.trim() || "Other";
      counts[service] = (counts[service] ?? 0) + 1;
    }

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [filteredBookings]);

  const mechanicBreakdown = useMemo(() => {
    return staff
      .map((person) => {
        const assigned = filteredBookings.filter(
          (booking) => booking.assigned_to === person.id
        );

        return {
          id: person.id,
          username: person.username,
          total: assigned.length,
          active: assigned.filter(
            (booking) =>
              booking.status !== "completed" &&
              booking.status !== "cancelled"
          ).length,
          completed: assigned.filter(
            (booking) =>
              booking.status === "completed" ||
              booking.repair_progress === "completed"
          ).length,
        };
      })
      .sort((a, b) => b.total - a.total);
  }, [filteredBookings, staff]);

  const monthlyTrend = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (5 - index),
        1
      );

      return {
        key: `${date.getFullYear()}-${date.getMonth()}`,
        label: date.toLocaleDateString("en-KE", {
          month: "short",
          year: "2-digit",
        }),
        count: 0,
        year: date.getFullYear(),
        month: date.getMonth(),
      };
    });

    for (const booking of filteredBookings) {
      const created = new Date(booking.created_at);

      if (Number.isNaN(created.getTime())) continue;

      const month = months.find(
        (item) =>
          item.year === created.getFullYear() &&
          item.month === created.getMonth()
      );

      if (month) month.count += 1;
    }

    return months;
  }, [filteredBookings]);

  const maximumTrend = Math.max(
    1,
    ...monthlyTrend.map((item) => item.count)
  );

  const maximumService = Math.max(
    1,
    ...serviceBreakdown.map((item) => item.count)
  );

  const maximumMechanic = Math.max(
    1,
    ...mechanicBreakdown.map((item) => item.total)
  );

  function handleDateRangeChange(value: DateRange) {
    setDateRange(value);
  }

  function handleExport() {
    downloadCsv(filteredBookings, staff);
  }

  return (
    <div className="report-manager">
      <div className="report-toolbar">
        <div>
          <h2>Garage performance</h2>
          <p>
            Review bookings, workshop activity, services and mechanic
            workloads.
          </p>
        </div>

        <div className="report-toolbar-actions">
          <button
            type="button"
            className="report-refresh"
            onClick={() => void loadReports()}
            disabled={loading}
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>

          <button
            type="button"
            className="report-export"
            onClick={handleExport}
            disabled={loading || filteredBookings.length === 0}
          >
            Export CSV
          </button>
        </div>
      </div>

      <section className="report-filter-panel">
        <div className="report-filter-heading">
          <div>
            <h3>Report period</h3>
            <p>
              Date filters use the booking creation date, not the preferred
              service date.
            </p>
          </div>

          <span>
            {filteredBookings.length} records
          </span>
        </div>

        <div className="report-filter-controls">
          <select
            value={dateRange}
            onChange={(event) =>
              handleDateRangeChange(event.target.value as DateRange)
            }
            aria-label="Report date range"
          >
            <option value="all">All time</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="custom">Custom dates</option>
          </select>

          {dateRange === "custom" && (
            <div className="report-date-inputs">
              <label>
                From
                <input
                  type="date"
                  value={startDate}
                  max={endDate || undefined}
                  onChange={(event) => setStartDate(event.target.value)}
                />
              </label>

              <label>
                To
                <input
                  type="date"
                  value={endDate}
                  min={startDate || undefined}
                  onChange={(event) => setEndDate(event.target.value)}
                />
              </label>
            </div>
          )}
        </div>
      </section>

      {error && (
        <div className="report-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="report-empty">
          Loading garage reports...
        </div>
      ) : (
        <>
          <section className="report-stat-grid">
            <div className="report-stat-card">
              <span>Total bookings</span>
              <strong>{statistics.total}</strong>
              <small>Records in selected period</small>
            </div>

            <div className="report-stat-card">
              <span>Pending</span>
              <strong>{statistics.pending}</strong>
              <small>Awaiting confirmation</small>
            </div>

            <div className="report-stat-card">
              <span>Confirmed</span>
              <strong>{statistics.confirmed}</strong>
              <small>Confirmed bookings</small>
            </div>

            <div className="report-stat-card">
              <span>Completed</span>
              <strong>{statistics.completed}</strong>
              <small>Completed bookings</small>
            </div>

            <div className="report-stat-card">
              <span>Cancelled</span>
              <strong>{statistics.cancelled}</strong>
              <small>Cancelled bookings</small>
            </div>

            <div className="report-stat-card">
              <span>Assigned jobs</span>
              <strong>{statistics.assigned}</strong>
              <small>Bookings with a mechanic</small>
            </div>
          </section>

          <section className="report-panel">
            <div className="report-panel-heading">
              <div>
                <h3>Booking activity</h3>
                <p>Bookings created during the last six calendar months.</p>
              </div>
            </div>

            <div className="report-trend-chart">
              {monthlyTrend.map((item) => (
                <div className="report-trend-column" key={item.key}>
                  <strong>{item.count}</strong>

                  <div className="report-trend-track">
                    <div
                      className="report-trend-bar"
                      style={{
                        height: `${(item.count / maximumTrend) * 100}%`,
                      }}
                    />
                  </div>

                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          <div className="report-two-column">
            <section className="report-panel">
              <div className="report-panel-heading">
                <div>
                  <h3>Repair progress</h3>
                  <p>Current repair progress for filtered bookings.</p>
                </div>
              </div>

              <div className="report-progress-list">
                {[
                  {
                    label: "Not started",
                    count: statistics.notStarted,
                  },
                  {
                    label: "In progress",
                    count: statistics.inProgress,
                  },
                  {
                    label: "Waiting for parts",
                    count: statistics.waitingForParts,
                  },
                  {
                    label: "Ready for pickup",
                    count: statistics.readyForPickup,
                  },
                  {
                    label: "Repair completed",
                    count: statistics.repairCompleted,
                  },
                ].map((item) => (
                  <div className="report-progress-row" key={item.label}>
                    <div>
                      <span>{item.label}</span>
                      <strong>{item.count}</strong>
                    </div>

                    <div className="report-progress-track">
                      <div
                        className="report-progress-fill"
                        style={{
                          width: `${
                            statistics.total > 0
                              ? (item.count / statistics.total) * 100
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-panel">
              <div className="report-panel-heading">
                <div>
                  <h3>Popular services</h3>
                  <p>Most frequently requested services.</p>
                </div>
              </div>

              {serviceBreakdown.length > 0 ? (
                <div className="report-service-list">
                  {serviceBreakdown.map((item) => (
                    <div className="report-service-row" key={item.name}>
                      <div>
                        <span>{item.name}</span>
                        <strong>{item.count}</strong>
                      </div>

                      <div className="report-progress-track">
                        <div
                          className="report-service-fill"
                          style={{
                            width: `${
                              (item.count / maximumService) * 100
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="report-empty">
                  No service records for this period.
                </p>
              )}
            </section>
          </div>

          <section className="report-panel">
            <div className="report-panel-heading">
              <div>
                <h3>Mechanic workload</h3>
                <p>
                  Booking assignments and active workload for each mechanic.
                </p>
              </div>
            </div>

            {mechanicBreakdown.length > 0 ? (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Mechanic</th>
                      <th>Assigned bookings</th>
                      <th>Active bookings</th>
                      <th>Completed</th>
                      <th>Workload</th>
                    </tr>
                  </thead>

                  <tbody>
                    {mechanicBreakdown.map((mechanic) => (
                      <tr key={mechanic.id}>
                        <td>
                          <strong>{mechanic.username}</strong>
                        </td>
                        <td>{mechanic.total}</td>
                        <td>{mechanic.active}</td>
                        <td>{mechanic.completed}</td>
                        <td>
                          <div className="report-table-progress">
                            <div className="report-progress-track">
                              <div
                                className="report-service-fill"
                                style={{
                                  width: `${
                                    (mechanic.total / maximumMechanic) *
                                    100
                                  }%`,
                                }}
                              />
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="report-empty">
                No mechanic assignments found for this period.
              </p>
            )}

            <div className="report-unassigned-note">
              <span>Unassigned bookings</span>
              <strong>{statistics.unassigned}</strong>
            </div>
          </section>

          <section className="report-panel">
            <div className="report-panel-heading">
              <div>
                <h3>Booking records</h3>
                <p>
                  The records included in this report and CSV export.
                </p>
              </div>

              <span>{filteredBookings.length} records</span>
            </div>

            {filteredBookings.length > 0 ? (
              <div className="report-table-wrapper">
                <table className="report-table">
                  <thead>
                    <tr>
                      <th>Customer</th>
                      <th>Vehicle</th>
                      <th>Service</th>
                      <th>Status</th>
                      <th>Repair progress</th>
                      <th>Mechanic</th>
                      <th>Created</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredBookings.map((booking) => {
                      const customer = getRelation(booking.customers);
                      const vehicle = getRelation(booking.vehicles);

                      const mechanic = booking.assigned_to
                        ? staff.find(
                            (person) => person.id === booking.assigned_to
                          )?.username ?? "Assigned mechanic"
                        : "Unassigned";

                      return (
                        <tr key={booking.id}>
                          <td>
                            <strong>
                              {customer?.full_name ?? "Unknown customer"}
                            </strong>
                            <small>{customer?.phone ?? "—"}</small>
                          </td>

                          <td>
                            {vehicle?.registration ?? "—"}
                            <small>
                              {[vehicle?.make, vehicle?.model]
                                .filter(Boolean)
                                .join(" ") || "—"}
                            </small>
                          </td>

                          <td>{booking.service_requested}</td>

                          <td>
                            <span
                              className={`report-status status-${booking.status}`}
                            >
                              {getStatusLabel(booking.status)}
                            </span>
                          </td>

                          <td>
                            {getStatusLabel(booking.repair_progress)}
                          </td>

                          <td>{mechanic}</td>

                          <td>{formatDate(booking.created_at)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="report-empty">
                No bookings found for the selected period.
              </p>
            )}
          </section>

          <p className="report-disclaimer">
            Reports are based on booking records and mechanic assignments.
            Financial and revenue reporting is not available until payment
            records are added to the system.
          </p>
        </>
      )}
    </div>
  );
}
