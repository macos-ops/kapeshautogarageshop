
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Vehicle = {
  id: string;
  registration: string;
  make: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  created_at: string;
};

type BookingVehicle = {
  registration: string;
  make: string | null;
  model: string | null;
  year: number | null;
};

type Relation<T> = T | T[] | null;

type Booking = {
  id: string;
  service_requested: string;
  problem_description: string | null;
  preferred_date: string | null;
  status: string;
  repair_progress: string;
  vehicle_id: string | null;
  assigned_to: string | null;
  created_at: string;
  vehicles: Relation<BookingVehicle>;
};

type Customer = {
  id: string;
  full_name: string;
  phone: string;
  email: string | null;
  created_at: string;
  vehicles: Vehicle[] | null;
  bookings: Booking[] | null;
};

function first<T>(value: Relation<T> | undefined): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function formatDate(value: string | null) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function readable(value: string) {
  return value.replace(/_/g, " ").replace(/\b\w/g, (letter) =>
    letter.toUpperCase()
  );
}

function statusColor(status: string) {
  switch (status.toLowerCase()) {
    case "completed":
    case "ready_for_pickup":
      return "#22c55e";
    case "confirmed":
    case "in_progress":
      return "#60a5fa";
    case "pending":
    case "waiting_for_parts":
      return "#f6c445";
    case "cancelled":
      return "#f87171";
    default:
      return "#a1a1aa";
  }
}

export default function CustomerManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadCustomers = useCallback(async (refresh = false) => {
    if (refresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const response = await fetch("/api/admin/customers", {
        method: "GET",
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load customers.");
      }

      setCustomers(result.customers ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const filteredCustomers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return customers;

    return customers.filter((customer) => {
      const customerMatch = [
        customer.full_name,
        customer.phone,
        customer.email ?? "",
      ].some((value) => value.toLowerCase().includes(query));

      const vehicleMatch = (customer.vehicles ?? []).some((vehicle) =>
        [
          vehicle.registration,
          vehicle.make ?? "",
          vehicle.model ?? "",
        ].some((value) => value.toLowerCase().includes(query))
      );

      return customerMatch || vehicleMatch;
    });
  }, [customers, search]);

  const totalVehicles = customers.reduce(
    (total, customer) => total + (customer.vehicles?.length ?? 0),
    0
  );

  const totalBookings = customers.reduce(
    (total, customer) => total + (customer.bookings?.length ?? 0),
    0
  );

  const completedBookings = customers.reduce(
    (total, customer) =>
      total +
      (customer.bookings ?? []).filter(
        (booking) => booking.status === "completed"
      ).length,
    0
  );

  return (
    <div style={{ color: "#f4f4f5" }}>
      {/* Summary */}
      <div style={styles.summaryGrid}>
        <SummaryCard label="Customer Records" value={customers.length} />
        <SummaryCard label="Registered Vehicles" value={totalVehicles} />
        <SummaryCard label="Total Bookings" value={totalBookings} />
        <SummaryCard label="Completed Jobs" value={completedBookings} />
      </div>

      {/* Search and refresh */}
      <div style={styles.toolbar}>
        <div style={{ flex: 1, minWidth: 220 }}>
          <input
            type="search"
            placeholder="Search name, phone, email or vehicle..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            style={styles.search}
          />
        </div>

        <button
          type="button"
          onClick={() => loadCustomers(true)}
          disabled={refreshing || loading}
          style={styles.refreshButton}
        >
          {refreshing ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div style={styles.error}>
          {error}
          <button
            type="button"
            onClick={() => loadCustomers()}
            style={styles.retryButton}
          >
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div style={styles.empty}>Loading customer records...</div>
      ) : filteredCustomers.length === 0 ? (
        <div style={styles.empty}>
          {search
            ? "No customers match your search."
            : "No customer records found."}
        </div>
      ) : (
        <>
          <p style={styles.resultCount}>
            Showing {filteredCustomers.length} of {customers.length} customer
            records
          </p>

          <div style={{ display: "grid", gap: 14 }}>
            {filteredCustomers.map((customer) => {
              const vehicles = customer.vehicles ?? [];
              const bookings = [...(customer.bookings ?? [])].sort(
                (a, b) =>
                  new Date(b.created_at).getTime() -
                  new Date(a.created_at).getTime()
              );

              const expanded = expandedId === customer.id;

              return (
                <div key={customer.id} style={styles.customerCard}>
                  <div style={styles.customerHeader}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h3 style={styles.customerName}>
                        {customer.full_name}
                      </h3>

                      <p style={styles.contact}>
                        <span>{customer.phone}</span>
                        {customer.email && (
                          <span> · {customer.email}</span>
                        )}
                      </p>

                      <div style={styles.customerMeta}>
                        <span>
                          {vehicles.length} vehicle
                          {vehicles.length === 1 ? "" : "s"}
                        </span>
                        <span>·</span>
                        <span>
                          {bookings.length} booking
                          {bookings.length === 1 ? "" : "s"}
                        </span>
                        <span>·</span>
                        <span>Joined {formatDate(customer.created_at)}</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(expanded ? null : customer.id)
                      }
                      style={styles.detailsButton}
                    >
                      {expanded ? "Hide details" : "View details"}
                    </button>
                  </div>

                  {expanded && (
                    <div style={styles.details}>
                      {/* Customer information */}
                      <section>
                        <h4 style={styles.sectionTitle}>
                          Customer Information
                        </h4>

                        <div style={styles.infoGrid}>
                          <Info label="Full name" value={customer.full_name} />
                          <Info label="Phone" value={customer.phone} />
                          <Info
                            label="Email"
                            value={customer.email || "Not provided"}
                          />
                          <Info
                            label="Customer since"
                            value={formatDate(customer.created_at)}
                          />
                        </div>
                      </section>

                      {/* Vehicles */}
                      <section>
                        <h4 style={styles.sectionTitle}>
                          Registered Vehicles ({vehicles.length})
                        </h4>

                        {vehicles.length === 0 ? (
                          <p style={styles.muted}>No vehicles registered.</p>
                        ) : (
                          <div style={styles.itemGrid}>
                            {vehicles.map((vehicle) => (
                              <div key={vehicle.id} style={styles.itemCard}>
                                <strong style={styles.registration}>
                                  {vehicle.registration}
                                </strong>
                                <p style={styles.itemText}>
                                  {[vehicle.make, vehicle.model]
                                    .filter(Boolean)
                                    .join(" ") || "Vehicle details unavailable"}
                                </p>
                                <p style={styles.muted}>
                                  Year: {vehicle.year ?? "Not provided"}
                                </p>
                                <p style={styles.muted}>
                                  Mileage:{" "}
                                  {vehicle.mileage !== null
                                    ? `${vehicle.mileage.toLocaleString()} km`
                                    : "Not provided"}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>

                      {/* Booking and repair history */}
                      <section>
                        <h4 style={styles.sectionTitle}>
                          Booking & Repair History ({bookings.length})
                        </h4>

                        {bookings.length === 0 ? (
                          <p style={styles.muted}>No booking history.</p>
                        ) : (
                          <div style={{ display: "grid", gap: 12 }}>
                            {bookings.map((booking) => {
                              const vehicle = first(booking.vehicles);

                              return (
                                <div
                                  key={booking.id}
                                  style={styles.bookingCard}
                                >
                                  <div style={styles.bookingTop}>
                                    <strong>{booking.service_requested}</strong>
                                    <span
                                      style={{
                                        ...styles.status,
                                        color: statusColor(booking.status),
                                      }}
                                    >
                                      {readable(booking.status)}
                                    </span>
                                  </div>

                                  <div style={styles.infoGrid}>
                                    <Info
                                      label="Vehicle"
                                      value={
                                        vehicle
                                          ? `${vehicle.registration} · ${vehicle.make ?? ""} ${vehicle.model ?? ""}`
                                          : "Not specified"
                                      }
                                    />
                                    <Info
                                      label="Booking date"
                                      value={formatDate(booking.created_at)}
                                    />
                                    <Info
                                      label="Preferred date"
                                      value={formatDate(booking.preferred_date)}
                                    />
                                    <Info
                                      label="Repair progress"
                                      value={readable(
                                        booking.repair_progress || "not_started"
                                      )}
                                    />
                                  </div>

                                  {booking.problem_description && (
                                    <p style={styles.description}>
                                      <strong>Problem reported:</strong>{" "}
                                      {booking.problem_description}
                                    </p>
                                  )}

                                  {booking.status === "completed" &&
                                    booking.repair_progress !== "completed" && (
                                      <p style={styles.warning}>
                                        Note: Booking status and repair progress
                                        do not match.
                                      </p>
                                    )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div style={styles.summaryCard}>
      <p style={styles.summaryLabel}>{label}</p>
      <strong style={styles.summaryValue}>{value}</strong>
    </div>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={styles.infoLabel}>{label}</p>
      <p style={styles.infoValue}>{value}</p>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
    gap: 12,
    marginBottom: 20,
  },
  summaryCard: {
    background: "#181a1e",
    border: "1px solid #303238",
    borderRadius: 12,
    padding: 16,
  },
  summaryLabel: {
    color: "#a1a1aa",
    fontSize: 12,
    margin: "0 0 8px",
  },
  summaryValue: {
    color: "#f6c445",
    fontSize: 25,
  },
  toolbar: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
    marginBottom: 14,
  },
  search: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    background: "#181a1e",
    border: "1px solid #3a3c42",
    borderRadius: 9,
    color: "#fff",
    fontSize: 14,
    outline: "none",
  },
  refreshButton: {
    padding: "11px 18px",
    background: "#f6c445",
    border: "none",
    borderRadius: 9,
    color: "#171717",
    fontWeight: 700,
    cursor: "pointer",
  },
  resultCount: {
    color: "#a1a1aa",
    fontSize: 13,
    marginBottom: 12,
  },
  customerCard: {
    background: "#181a1e",
    border: "1px solid #303238",
    borderRadius: 12,
    overflow: "hidden",
  },
  customerHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: 16,
    flexWrap: "wrap",
  },
  customerName: {
    fontSize: 17,
    fontWeight: 700,
    margin: "0 0 6px",
    color: "#fff",
  },
  contact: {
    color: "#d4d4d8",
    fontSize: 13,
    margin: "0 0 8px",
    overflowWrap: "anywhere",
  },
  customerMeta: {
    display: "flex",
    gap: 7,
    flexWrap: "wrap",
    color: "#a1a1aa",
    fontSize: 12,
  },
  detailsButton: {
    background: "transparent",
    border: "1px solid #f6c445",
    color: "#f6c445",
    padding: "9px 13px",
    borderRadius: 8,
    cursor: "pointer",
    fontWeight: 600,
  },
  details: {
    borderTop: "1px solid #303238",
    padding: 16,
    display: "grid",
    gap: 22,
  },
  sectionTitle: {
    fontSize: 15,
    color: "#f6c445",
    margin: "0 0 13px",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
    gap: 14,
  },
  infoLabel: {
    color: "#a1a1aa",
    fontSize: 11,
    margin: "0 0 5px",
  },
  infoValue: {
    color: "#f4f4f5",
    fontSize: 13,
    margin: 0,
    overflowWrap: "anywhere",
  },
  itemGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
    gap: 10,
  },
  itemCard: {
    background: "#22252a",
    border: "1px solid #383b42",
    borderRadius: 9,
    padding: 13,
  },
  registration: {
    color: "#f6c445",
    fontSize: 15,
  },
  itemText: {
    color: "#f4f4f5",
    fontSize: 13,
    margin: "8px 0",
  },
  muted: {
    color: "#a1a1aa",
    fontSize: 12,
  },
  bookingCard: {
    background: "#22252a",
    border: "1px solid #383b42",
    borderRadius: 9,
    padding: 14,
    display: "grid",
    gap: 14,
  },
  bookingTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    flexWrap: "wrap",
    fontSize: 14,
  },
  status: {
    fontSize: 12,
    fontWeight: 700,
  },
  description: {
    color: "#d4d4d8",
    fontSize: 12,
    margin: 0,
    lineHeight: 1.6,
  },
  warning: {
    color: "#f6c445",
    fontSize: 12,
    margin: 0,
  },
  empty: {
    background: "#181a1e",
    border: "1px solid #303238",
    borderRadius: 10,
    padding: 28,
    textAlign: "center",
    color: "#a1a1aa",
  },
  error: {
    background: "#3b1717",
    border: "1px solid #7f1d1d",
    borderRadius: 9,
    padding: 14,
    color: "#fecaca",
    marginBottom: 14,
  },
  retryButton: {
    display: "block",
    marginTop: 10,
    background: "transparent",
    border: "1px solid #fca5a5",
    color: "#fecaca",
    padding: "7px 12px",
    borderRadius: 7,
    cursor: "pointer",
  },
};
