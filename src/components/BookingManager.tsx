
"use client";

import { useCallback, useEffect, useState } from "react";

type Staff = {
  id: string;
  username: string;
};

type Customer = {
  full_name: string;
  phone: string;
  email: string | null;
};

type Vehicle = {
  registration: string;
  make: string | null;
  model: string | null;
  year: number | null;
};

type Booking = {
  id: string;
  service_requested: string;
  problem_description: string | null;
  preferred_date: string | null;
  status: string;
  repair_progress: string | null;
  assigned_to: string | null;
  created_at: string;
  customers: Customer[] | Customer | null;
  vehicles: Vehicle[] | Vehicle | null;
};

const statuses = [
  "pending",
  "confirmed",
  "cancelled",
  "completed",
] as const;

function first<T>(value: T[] | T | null | undefined): T | undefined {
  if (Array.isArray(value)) return value[0];
  return value ?? undefined;
}

function readable(value: string | null | undefined) {
  if (!value) return "Not set";

  return value
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

const styles = {
  section: {
    width: "100%",
    marginTop: 32,
    color: "#f6f6f3",
  } as const,

  heading: {
    margin: "0 0 8px",
    fontSize: 22,
    fontWeight: 800,
    color: "#f6c445",
  } as const,

  description: {
    margin: "0 0 20px",
    color: "#a0a3a8",
    fontSize: 13,
    lineHeight: 1.7,
  } as const,

  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 12,
    margin: "20px 0 36px",
  } as const,

  summaryCard: {
    minWidth: 0,
    padding: 18,
    background: "#181a1e",
    border: "1px solid #292b2f",
    borderRadius: 10,
  } as const,

  summaryLabel: {
    margin: 0,
    color: "#a0a3a8",
    fontSize: 12,
  } as const,

  summaryValue: {
    margin: "9px 0 0",
    color: "#f6c445",
    fontSize: 30,
    fontWeight: 800,
  } as const,

  button: {
    minHeight: 42,
    padding: "10px 16px",
    border: "none",
    borderRadius: 7,
    background: "#f6c445",
    color: "#111",
    fontSize: 12,
    fontWeight: 800,
    cursor: "pointer",
  } as const,

  secondaryButton: {
    minHeight: 42,
    padding: "10px 16px",
    border: "1px solid #44474d",
    borderRadius: 7,
    background: "#202226",
    color: "#f6f6f3",
    fontSize: 12,
    fontWeight: 700,
    cursor: "pointer",
  } as const,

  filters: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: 16,
    marginTop: 22,
  } as const,

  control: {
    display: "block",
    width: "100%",
    minWidth: 0,
    minHeight: 45,
    marginTop: 7,
    padding: "10px 12px",
    border: "1px solid #383b40",
    borderRadius: 7,
    background: "#101215",
    color: "#f6f6f3",
    fontSize: 13,
    boxSizing: "border-box",
  } as const,

  label: {
    display: "block",
    marginBottom: 5,
    color: "#dedede",
    fontSize: 12,
    fontWeight: 700,
  } as const,

  card: {
    minWidth: 0,
    padding: 22,
    border: "1px solid #292b2f",
    borderRadius: 11,
    background: "#181a1e",
    overflowWrap: "anywhere",
  } as const,

  detail: {
    margin: "10px 0",
    color: "#c5c7ca",
    fontSize: 13,
    lineHeight: 1.6,
  } as const,

  cardSelect: {
    display: "block",
    width: "100%",
    maxWidth: 400,
    minHeight: 43,
    marginTop: 7,
    padding: "10px 12px",
    border: "1px solid #383b40",
    borderRadius: 7,
    background: "#101215",
    color: "#f6f6f3",
    fontSize: 13,
  } as const,
};

export default function BookingManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [mechanicFilter, setMechanicFilter] = useState("all");

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load bookings.");
      }

      setBookings(result.bookings ?? []);
      setStaff(result.staff ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not load bookings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadBookings();
  }, [loadBookings]);

  async function updateBooking(
    bookingId: string,
    action: "assign" | "status",
    value: string
  ) {
    setBusyId(bookingId);
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          action === "assign"
            ? { bookingId, action, staffId: value }
            : { bookingId, action, status: value }
        ),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not update booking.");
      }

      setMessage(result.message || "Booking updated successfully.");

      await loadBookings();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update booking."
      );
    } finally {
      setBusyId("");
    }
  }

  // Dashboard summary

  const totalBookings = bookings.length;

  const pendingBookings = bookings.filter(
    (booking) => booking.status === "pending"
  ).length;

  const confirmedBookings = bookings.filter(
    (booking) => booking.status === "confirmed"
  ).length;

  const completedBookings = bookings.filter(
    (booking) => booking.status === "completed"
  ).length;

  const totalMechanics = staff.length;

  const summaryCards = [
    {
      title: "Total bookings",
      value: totalBookings,
      color: "#f6c445",
    },
    {
      title: "Pending bookings",
      value: pendingBookings,
      color: "#d97706",
    },
    {
      title: "Confirmed bookings",
      value: confirmedBookings,
      color: "#0891b2",
    },
    {
      title: "Completed bookings",
      value: completedBookings,
      color: "#16a34a",
    },
    {
      title: "Mechanics",
      value: totalMechanics,
      color: "#8b5cf6",
    },
  ];

  // Search and filters

  const query = search.trim().toLowerCase();

  const filteredBookings = bookings.filter((booking) => {
    const customer = first(booking.customers);
    const vehicle = first(booking.vehicles);

    const assignedStaff = staff.find(
      (member) => member.id === booking.assigned_to
    );

    const searchable = [
      customer?.full_name,
      customer?.phone,
      customer?.email,
      vehicle?.registration,
      vehicle?.make,
      vehicle?.model,
      booking.service_requested,
      booking.status,
      assignedStaff?.username,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    const matchesSearch = searchable.includes(query);

    const matchesStatus =
      statusFilter === "all" || booking.status === statusFilter;

    const matchesMechanic =
      mechanicFilter === "all" ||
      (mechanicFilter === "unassigned"
        ? !booking.assigned_to
        : booking.assigned_to === mechanicFilter);

    return matchesSearch && matchesStatus && matchesMechanic;
  });

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setMechanicFilter("all");
  }

  return (
    <section
      id="booking-management"
      style={styles.section}
    >
      {/* OVERVIEW */}

      <div id="overview">
        <h2 style={styles.heading}>Garage overview</h2>

        <p style={styles.description}>
          Monitor your garage bookings and mechanic activity.
        </p>

        <div style={styles.summaryGrid}>
          {summaryCards.map((card) => (
            <div
              key={card.title}
              style={{
                ...styles.summaryCard,
                borderLeft: `4px solid ${card.color}`,
              }}
            >
              <p style={styles.summaryLabel}>{card.title}</p>

              <h2 style={styles.summaryValue}>
                {card.value}
              </h2>
            </div>
          ))}
        </div>
      </div>

      {/* BOOKING MANAGEMENT */}

      <div>
        <h2 style={styles.heading}>Booking management</h2>

        <p style={styles.description}>
          Review customer requests, assign mechanics, and track repair progress.
        </p>

        <button
          type="button"
          onClick={() => void loadBookings()}
          disabled={loading || Boolean(busyId)}
          style={{
            ...styles.button,
            opacity: loading || busyId ? 0.6 : 1,
          }}
        >
          {loading ? "Loading..." : "Refresh bookings"}
        </button>
      </div>

      {/* SEARCH AND FILTERS */}

      <div style={styles.filters}>
        <div>
          <label
            htmlFor="booking-search"
            style={styles.label}
          >
            Search bookings
          </label>

          <input
            id="booking-search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Customer, phone, registration..."
            style={styles.control}
          />
        </div>

        <div>
          <label
            htmlFor="status-filter"
            style={styles.label}
          >
            Filter by status
          </label>

          <select
            id="status-filter"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            style={styles.control}
          >
            <option value="all">All statuses</option>

            {statuses.map((status) => (
              <option key={status} value={status}>
                {readable(status)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="mechanic-filter"
            style={styles.label}
          >
            Filter by mechanic
          </label>

          <select
            id="mechanic-filter"
            value={mechanicFilter}
            onChange={(event) => setMechanicFilter(event.target.value)}
            style={styles.control}
          >
            <option value="all">All mechanics</option>
            <option value="unassigned">Not assigned</option>

            {staff.map((member) => (
              <option key={member.id} value={member.id}>
                {member.username}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* RESULTS COUNT */}

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 12,
          marginTop: 20,
        }}
      >
        <p style={{ color: "#a0a3a8", fontSize: 13 }}>
          Showing{" "}
          <strong style={{ color: "#f6c445" }}>
            {filteredBookings.length}
          </strong>{" "}
          of{" "}
          <strong style={{ color: "#f6c445" }}>
            {bookings.length}
          </strong>{" "}
          bookings
        </p>

        <button
          type="button"
          onClick={clearFilters}
          style={styles.secondaryButton}
        >
          Clear filters
        </button>
      </div>

      {/* MESSAGES */}

      {error && (
        <p
          role="alert"
          style={{
            padding: 12,
            border: "1px solid #8b3333",
            borderRadius: 7,
            background: "#321919",
            color: "#ffbaba",
            fontSize: 13,
            overflowWrap: "anywhere",
          }}
        >
          {error}
        </p>
      )}

      {message && (
        <p
          role="status"
          style={{
            padding: 12,
            border: "1px solid #28784a",
            borderRadius: 7,
            background: "#123c25",
            color: "#c6ffda",
            fontSize: 13,
          }}
        >
          {message}
        </p>
      )}

      {loading && (
        <p style={{ color: "#a0a3a8" }}>
          Loading bookings...
        </p>
      )}

      {!loading && bookings.length === 0 && !error && (
        <p style={{ color: "#a0a3a8" }}>
          No bookings found yet. Customer bookings will appear here.
        </p>
      )}

      {!loading && bookings.length > 0 && filteredBookings.length === 0 && (
        <p style={{ color: "#a0a3a8" }}>
          No bookings match your search or selected filters.
        </p>
      )}

      {/* BOOKING CARDS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 360px), 1fr))",
          gap: 16,
          marginTop: 20,
        }}
      >
        {filteredBookings.map((booking) => {
          const customer = first(booking.customers);
          const vehicle = first(booking.vehicles);

          const assignedStaff = staff.find(
            (member) => member.id === booking.assigned_to
          );

          return (
            <article
              key={booking.id}
              style={styles.card}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: 10,
                  marginBottom: 18,
                }}
              >
                <div>
                  <p
                    style={{
                      margin: "0 0 6px",
                      color: "#a0a3a8",
                      fontSize: 11,
                    }}
                  >
                    CUSTOMER
                  </p>

                  <h3
                    style={{
                      margin: 0,
                      color: "#f6c445",
                      fontSize: 19,
                      fontWeight: 800,
                    }}
                  >
                    {customer?.full_name || "Unknown customer"}
                  </h3>
                </div>

                <span
                  style={{
                    padding: "6px 10px",
                    border: "1px solid #44474d",
                    borderRadius: 20,
                    background: "#24262a",
                    color: "#f6c445",
                    fontSize: 11,
                    fontWeight: 700,
                  }}
                >
                  {readable(booking.status)}
                </span>
              </div>

              <div
                style={{
                  borderTop: "1px solid #292b2f",
                  borderBottom: "1px solid #292b2f",
                  padding: "12px 0",
                  marginBottom: 16,
                }}
              >
                <p style={styles.detail}>
                  <strong style={{ color: "#fff" }}>Phone:</strong>{" "}
                  {customer?.phone || "Not provided"}
                </p>

                {customer?.email && (
                  <p style={styles.detail}>
                    <strong style={{ color: "#fff" }}>Email:</strong>{" "}
                    {customer.email}
                  </p>
                )}

                <p style={styles.detail}>
                  <strong style={{ color: "#fff" }}>Vehicle:</strong>{" "}
                  {[
                    vehicle?.registration,
                    vehicle?.make,
                    vehicle?.model,
                    vehicle?.year,
                  ]
                    .filter(Boolean)
                    .join(" ") || "No vehicle details"}
                </p>

                <p style={styles.detail}>
                  <strong style={{ color: "#fff" }}>Service:</strong>{" "}
                  {booking.service_requested}
                </p>

                <p style={styles.detail}>
                  <strong style={{ color: "#fff" }}>Problem:</strong>{" "}
                  {booking.problem_description || "No description provided"}
                </p>

                <p style={styles.detail}>
                  <strong style={{ color: "#fff" }}>Preferred date:</strong>{" "}
                  {booking.preferred_date || "Not specified"}
                </p>
              </div>

              {/* REPAIR PROGRESS */}

              <div
                style={{
                  padding: 14,
                  marginBottom: 18,
                  border: "1px solid #514321",
                  borderRadius: 8,
                  background: "#211d13",
                }}
              >
                <p
                  style={{
                    margin: "0 0 5px",
                    color: "#a0a3a8",
                    fontSize: 11,
                  }}
                >
                  REPAIR PROGRESS
                </p>

                <strong
                  style={{
                    color: "#f6c445",
                    fontSize: 15,
                  }}
                >
                  {readable(booking.repair_progress)}
                </strong>
              </div>

              <p style={styles.detail}>
                <strong style={{ color: "#fff" }}>
                  Assigned mechanic:
                </strong>{" "}
                {assignedStaff?.username || "Not assigned"}
              </p>

              {/* ASSIGN MECHANIC */}

              <div style={{ marginTop: 18 }}>
                <label
                  htmlFor={`assign-${booking.id}`}
                  style={styles.label}
                >
                  Assign to mechanic
                </label>

                <select
                  id={`assign-${booking.id}`}
                  value={booking.assigned_to ?? ""}
                  onChange={(event) => {
                    if (event.target.value) {
                      void updateBooking(
                        booking.id,
                        "assign",
                        event.target.value
                      );
                    }
                  }}
                  disabled={Boolean(busyId) || staff.length === 0}
                  style={styles.cardSelect}
                >
                  <option value="">
                    {staff.length === 0
                      ? "Create a staff account first"
                      : "Choose a mechanic"}
                  </option>

                  {staff.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.username}
                    </option>
                  ))}
                </select>
              </div>

              {/* UPDATE BOOKING STATUS */}

              <div style={{ marginTop: 16 }}>
                <label
                  htmlFor={`status-${booking.id}`}
                  style={styles.label}
                >
                  Booking status
                </label>

                <select
                  id={`status-${booking.id}`}
                  value={booking.status}
                  onChange={(event) =>
                    void updateBooking(
                      booking.id,
                      "status",
                      event.target.value
                    )
                  }
                  disabled={Boolean(busyId)}
                  style={styles.cardSelect}
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {readable(status)}
                    </option>
                  ))}
                </select>
              </div>

              {busyId === booking.id && (
                <p
                  style={{
                    color: "#f6c445",
                    fontSize: 12,
                  }}
                >
                  Saving changes...
                </p>
              )}

              <p
                style={{
                  marginTop: 18,
                  paddingTop: 12,
                  borderTop: "1px solid #292b2f",
                  color: "#777b82",
                  fontSize: 10,
                  overflowWrap: "anywhere",
                }}
              >
                Booking reference: {booking.id}
              </p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
