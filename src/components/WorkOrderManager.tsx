
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Staff = {
  id: string;
  username: string;
};

type Customer = {
  full_name: string;
  phone: string;
  email?: string | null;
};

type Vehicle = {
  registration: string;
  make: string | null;
  model: string | null;
  year?: number | null;
};

type Relation<T> = T | T[] | null;

type Booking = {
  id: string;
  service_requested: string;
  problem_description: string | null;
  preferred_date: string | null;
  status: string;
  repair_progress: string | null;
  assigned_to: string | null;
  created_at: string;
  customers: Relation<Customer>;
  vehicles: Relation<Vehicle>;
};

const progressLabels: Record<string, string> = {
  not_started: "Not started",
  in_progress: "In progress",
  waiting_for_parts: "Waiting for parts",
  ready_for_pickup: "Ready for pickup",
  completed: "Completed",
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
  completed: "Completed",
};

function first<T>(value: Relation<T>): T | null {
  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

export default function WorkOrderManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadWorkOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load work orders.");
      }

      setBookings(result.bookings ?? []);
      setStaff(result.staff ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWorkOrders();
  }, [loadWorkOrders]);

  const activeBookings = bookings.filter(
    (booking) =>
      booking.status !== "cancelled" &&
      booking.status !== "completed"
  );

  const counts = {
    active: activeBookings.length,
    waiting: bookings.filter(
      (booking) => booking.repair_progress === "waiting_for_parts"
    ).length,
    ready: bookings.filter(
      (booking) => booking.repair_progress === "ready_for_pickup"
    ).length,
    completed: bookings.filter(
      (booking) =>
        booking.repair_progress === "completed" ||
        booking.status === "completed"
    ).length,
  };

  const filteredBookings = useMemo(() => {
    const query = search.trim().toLowerCase();

    return bookings.filter((booking) => {
      const customer = first(booking.customers);
      const vehicle = first(booking.vehicles);

      const mechanic = staff.find(
        (person) => person.id === booking.assigned_to
      );

      const matchesSearch =
        !query ||
        [
          booking.id,
          booking.service_requested,
          booking.problem_description,
          customer?.full_name,
          customer?.phone,
          vehicle?.registration,
          vehicle?.make,
          vehicle?.model,
          mechanic?.username,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" &&
          booking.status !== "cancelled" &&
          booking.status !== "completed") ||
        (filter === "unassigned" && !booking.assigned_to) ||
        (filter === "waiting" &&
          booking.repair_progress === "waiting_for_parts") ||
        (filter === "ready" &&
          booking.repair_progress === "ready_for_pickup") ||
        (filter === "completed" &&
          (booking.repair_progress === "completed" ||
            booking.status === "completed"));

      return matchesSearch && matchesFilter;
    });
  }, [bookings, staff, search, filter]);

  async function updateBooking(
    bookingId: string,
    action: "assign" | "status",
    value: string
  ) {
    setBusyId(bookingId);
    setError("");
    setMessage("");

    try {
      const body =
        action === "assign"
          ? {
              bookingId,
              action,
              staffId: value,
            }
          : {
              bookingId,
              action,
              status: value,
            };

      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update work order.");
      }

      setMessage(result.message || "Work order updated successfully.");

      await loadWorkOrders();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Update failed."
      );
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="work-orders-manager">
      <div className="work-orders-toolbar">
        <div>
          <h2>Workshop Overview</h2>
          <p>
            Monitor repair jobs, mechanic assignments and workshop progress.
          </p>
        </div>

        <button
          type="button"
          onClick={loadWorkOrders}
          disabled={loading || busyId !== null}
          className="work-order-refresh"
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      <div className="work-order-stats">
        <div className="work-order-stat">
          <span>Active jobs</span>
          <strong>{counts.active}</strong>
        </div>

        <div className="work-order-stat">
          <span>Waiting for parts</span>
          <strong>{counts.waiting}</strong>
        </div>

        <div className="work-order-stat">
          <span>Ready for pickup</span>
          <strong>{counts.ready}</strong>
        </div>

        <div className="work-order-stat">
          <span>Completed</span>
          <strong>{counts.completed}</strong>
        </div>
      </div>

      <div className="work-order-filters">
        <input
          type="search"
          placeholder="Search customer, vehicle, mechanic or job..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All work orders</option>
          <option value="active">Active jobs</option>
          <option value="unassigned">Unassigned jobs</option>
          <option value="waiting">Waiting for parts</option>
          <option value="ready">Ready for pickup</option>
          <option value="completed">Completed jobs</option>
        </select>
      </div>

      {error && (
        <div className="work-order-error" role="alert">
          {error}
        </div>
      )}

      {message && (
        <div className="work-order-message" role="status">
          {message}
        </div>
      )}

      {loading ? (
        <div className="work-order-empty">
          Loading workshop records...
        </div>
      ) : filteredBookings.length === 0 ? (
        <div className="work-order-empty">
          No work orders match your search or filter.
        </div>
      ) : (
        <div className="work-order-list">
          {filteredBookings.map((booking) => {
            const customer = first(booking.customers);
            const vehicle = first(booking.vehicles);

            const mechanic = staff.find(
              (person) => person.id === booking.assigned_to
            );

            const progress =
              booking.repair_progress || "not_started";

            return (
              <article className="work-order-card" key={booking.id}>
                <div className="work-order-card-header">
                  <div>
                    <span className="work-order-reference">
                      JOB #{booking.id.slice(0, 8).toUpperCase()}
                    </span>

                    <h3>
                      {booking.service_requested || "General repair"}
                    </h3>
                  </div>

                  <span
                    className={`work-order-status status-${booking.status}`}
                  >
                    {statusLabels[booking.status] || booking.status}
                  </span>
                </div>

                <div className="work-order-details">
                  <div>
                    <span>Customer</span>
                    <strong>
                      {customer?.full_name || "Unavailable"}
                    </strong>
                    <small>
                      {customer?.phone || "No phone"}
                    </small>
                    {customer?.email && (
                      <small>{customer.email}</small>
                    )}
                  </div>

                  <div>
                    <span>Vehicle</span>
                    <strong>
                      {[vehicle?.make, vehicle?.model]
                        .filter(Boolean)
                        .join(" ") || "Unknown vehicle"}
                    </strong>
                    <small>
                      {vehicle?.registration || "No registration"}
                    </small>
                    {vehicle?.year && (
                      <small>{vehicle.year}</small>
                    )}
                  </div>

                  <div>
                    <span>Preferred date</span>
                    <strong>
                      {booking.preferred_date || "Not specified"}
                    </strong>
                  </div>
                </div>

                <div className="work-order-problem">
                  <span>Reported problem</span>
                  <p>
                    {booking.problem_description ||
                      "No problem description provided."}
                  </p>
                </div>

                <div className="work-order-progress">
                  <span>Repair progress</span>
                  <strong>
                    {progressLabels[progress] || progress}
                  </strong>
                  <p>
                    Progress is updated by the assigned mechanic through
                    the staff dashboard.
                  </p>
                </div>

                <div className="work-order-controls">
                  <label>
                    <span>Assigned mechanic</span>
                    <select
                      value={booking.assigned_to || ""}
                      disabled={busyId === booking.id}
                      onChange={(event) =>
                        updateBooking(
                          booking.id,
                          "assign",
                          event.target.value
                        )
                      }
                    >
                      <option value="">Unassigned</option>

                      {staff.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.username}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    <span>Booking status</span>
                    <select
                      value={booking.status}
                      disabled={busyId === booking.id}
                      onChange={(event) =>
                        updateBooking(
                          booking.id,
                          "status",
                          event.target.value
                        )
                      }
                    >
                      {Object.entries(statusLabels).map(
                        ([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        )
                      )}
                    </select>
                  </label>
                </div>

                {busyId === booking.id && (
                  <p className="work-order-saving">
                    Saving changes...
                  </p>
                )}

                {mechanic && (
                  <p className="work-order-results">
                    Assigned to: {mechanic.username}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}

      <div className="work-order-results">
        Showing {filteredBookings.length} of {bookings.length} work orders
      </div>
    </div>
  );
}
