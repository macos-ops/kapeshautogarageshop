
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

type ViewMode = "month" | "week" | "day";

function getRelation<T>(value: T[] | T | null): T | null {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
}

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();

  result.setDate(result.getDate() - ((day + 6) % 7));
  result.setHours(0, 0, 0, 0);

  return result;
}

function addDays(date: Date, amount: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + amount);

  return result;
}

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function statusLabel(status: string): string {
  return status.replaceAll("_", " ");
}

export default function SchedulingManager() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedDate, setSelectedDate] = useState<Date>(
    () => new Date()
  );

  const [view, setView] = useState<ViewMode>("month");
  const [mechanicFilter, setMechanicFilter] = useState("all");

  const loadSchedule = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/bookings", {
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Could not load the workshop schedule."
        );
      }

      setBookings(data.bookings ?? []);
      setStaff(data.staff ?? []);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load the workshop schedule."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSchedule();
  }, [loadSchedule]);

  // Mechanic filtering:
  // "all" = every mechanic
  // "" = bookings without an assigned mechanic
  // Otherwise = selected mechanic ID
  const matchesMechanic = useCallback(
    (booking: Booking) => {
      if (mechanicFilter === "all") return true;

      if (mechanicFilter === "") {
        return !booking.assigned_to;
      }

      return booking.assigned_to === mechanicFilter;
    },
    [mechanicFilter]
  );

  const scheduledBookings = useMemo(() => {
    return bookings.filter(
      (booking) =>
        Boolean(booking.preferred_date) &&
        booking.status !== "cancelled" &&
        matchesMechanic(booking)
    );
  }, [bookings, matchesMechanic]);

  const unscheduledBookings = useMemo(() => {
    return bookings.filter(
      (booking) =>
        !booking.preferred_date &&
        booking.status !== "cancelled" &&
        matchesMechanic(booking)
    );
  }, [bookings, matchesMechanic]);

  const bookingsByDate = useMemo(() => {
    const grouped: Record<string, Booking[]> = {};

    for (const booking of scheduledBookings) {
      const key = booking.preferred_date!;

      if (!grouped[key]) {
        grouped[key] = [];
      }

      grouped[key].push(booking);
    }

    return grouped;
  }, [scheduledBookings]);

  const monthStart = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth(),
    1
  );

  const monthEnd = new Date(
    selectedDate.getFullYear(),
    selectedDate.getMonth() + 1,
    0
  );

  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = addDays(startOfWeek(monthEnd), 6);

  const monthDays = useMemo(() => {
    const days: Date[] = [];

    for (
      let date = new Date(calendarStart);
      date <= calendarEnd;
      date = addDays(date, 1)
    ) {
      days.push(new Date(date));
    }

    return days;
  }, [calendarStart.getTime(), calendarEnd.getTime()]);

  const weekStart = startOfWeek(selectedDate);

  const visibleDates = useMemo(() => {
    if (view === "day") {
      return [selectedDate];
    }

    if (view === "week") {
      return Array.from({ length: 7 }, (_, index) =>
        addDays(weekStart, index)
      );
    }

    return monthDays;
  }, [view, selectedDate, weekStart, monthDays]);

  const selectedBookings =
    bookingsByDate[dateKey(selectedDate)] ?? [];

  function changePeriod(direction: number) {
    setSelectedDate((current) => {
      const next = new Date(current);

      if (view === "month") {
        next.setDate(1);
        next.setMonth(next.getMonth() + direction);
      } else if (view === "week") {
        next.setDate(next.getDate() + direction * 7);
      } else {
        next.setDate(next.getDate() + direction);
      }

      return next;
    });
  }

  function getMechanic(booking: Booking): string {
    if (!booking.assigned_to) {
      return "Unassigned";
    }

    return (
      staff.find(
        (person) => person.id === booking.assigned_to
      )?.username ?? "Assigned mechanic"
    );
  }

  function renderBooking(booking: Booking) {
    const customer = getRelation(booking.customers);
    const vehicle = getRelation(booking.vehicles);

    return (
      <div className="schedule-booking" key={booking.id}>
        <div className="schedule-booking-top">
          <strong>
            {customer?.full_name ?? "Unknown customer"}
          </strong>

          <span
            className={`schedule-status status-${booking.status}`}
          >
            {statusLabel(booking.status)}
          </span>
        </div>

        <p className="schedule-vehicle">
          {vehicle?.registration ?? "No registration"} ·{" "}
          {[vehicle?.make, vehicle?.model]
            .filter(Boolean)
            .join(" ") || "Vehicle"}
        </p>

        <p className="schedule-service">
          {booking.service_requested}
        </p>

        <p className="schedule-mechanic">
          Mechanic: {getMechanic(booking)}
        </p>
      </div>
    );
  }

  const heading =
    view === "month"
      ? selectedDate.toLocaleDateString("en-KE", {
          month: "long",
          year: "numeric",
        })
      : view === "week"
        ? `${formatDate(weekStart)} – ${formatDate(
            addDays(weekStart, 6)
          )}`
        : formatDate(selectedDate);

  return (
    <div className="schedule-manager">
      <div className="schedule-toolbar">
        <div>
          <h2>Workshop calendar</h2>
          <p>
            Organise bookings by preferred service date and mechanic.
          </p>
        </div>

        <button
          type="button"
          className="schedule-refresh"
          onClick={() => void loadSchedule()}
          disabled={loading}
        >
          {loading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="schedule-summary">
        <div className="schedule-summary-card">
          <span>Scheduled bookings</span>
          <strong>{scheduledBookings.length}</strong>
        </div>

        <div className="schedule-summary-card">
          <span>Unscheduled bookings</span>
          <strong>{unscheduledBookings.length}</strong>
        </div>

        <div className="schedule-summary-card">
          <span>Selected day</span>
          <strong>{selectedBookings.length}</strong>
        </div>

        <div className="schedule-summary-card">
          <span>Mechanics</span>
          <strong>{staff.length}</strong>
        </div>
      </div>

      <div className="schedule-controls">
        <div className="schedule-navigation">
          <button
            type="button"
            onClick={() => changePeriod(-1)}
          >
            Previous
          </button>

          <button
            type="button"
            onClick={() => setSelectedDate(new Date())}
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => changePeriod(1)}
          >
            Next
          </button>

          <strong>{heading}</strong>
        </div>

        <div className="schedule-filters">
          <select
            value={mechanicFilter}
            onChange={(event) =>
              setMechanicFilter(event.target.value)
            }
            aria-label="Filter bookings by mechanic"
          >
            <option value="all">All mechanics</option>
            <option value="">Unassigned</option>

            {staff.map((person) => (
              <option key={person.id} value={person.id}>
                {person.username}
              </option>
            ))}
          </select>

          <div className="schedule-view-switch">
            {(["month", "week", "day"] as ViewMode[]).map(
              (mode) => (
                <button
                  type="button"
                  key={mode}
                  className={view === mode ? "active" : ""}
                  onClick={() => setView(mode)}
                >
                  {mode}
                </button>
              )
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="schedule-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="schedule-empty">
          Loading workshop calendar...
        </div>
      ) : (
        <>
          {view === "month" ? (
            <div className="schedule-calendar">
              <div className="schedule-weekdays">
                {[
                  "Mon",
                  "Tue",
                  "Wed",
                  "Thu",
                  "Fri",
                  "Sat",
                  "Sun",
                ].map((day) => (
                  <div key={day}>{day}</div>
                ))}
              </div>

              <div className="schedule-month-grid">
                {visibleDates.map((date) => {
                  const key = dateKey(date);
                  const dayBookings =
                    bookingsByDate[key] ?? [];

                  const isCurrentMonth =
                    date.getMonth() === selectedDate.getMonth();

                  const isSelected =
                    key === dateKey(selectedDate);

                  return (
                    <button
                      type="button"
                      key={key}
                      className={[
                        "schedule-day",
                        !isCurrentMonth ? "outside-month" : "",
                        isSelected ? "selected" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => {
                        setSelectedDate(date);
                        setView("day");
                      }}
                    >
                      <span className="schedule-day-number">
                        {date.getDate()}
                      </span>

                      {dayBookings.length > 0 && (
                        <span className="schedule-day-count">
                          {dayBookings.length}{" "}
                          {dayBookings.length === 1
                            ? "booking"
                            : "bookings"}
                        </span>
                      )}

                      {dayBookings.slice(0, 2).map((booking) => {
                        const customer = getRelation(
                          booking.customers
                        );

                        return (
                          <span
                            className="schedule-calendar-item"
                            key={booking.id}
                          >
                            {customer?.full_name ?? "Customer"}
                          </span>
                        );
                      })}

                      {dayBookings.length > 2 && (
                        <span className="schedule-more">
                          +{dayBookings.length - 2} more
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="schedule-period-list">
              {visibleDates.map((date) => {
                const key = dateKey(date);
                const dayBookings =
                  bookingsByDate[key] ?? [];

                return (
                  <section
                    className="schedule-period-day"
                    key={key}
                  >
                    <div className="schedule-period-heading">
                      <strong>{formatDate(date)}</strong>
                      <span>
                        {dayBookings.length} bookings
                      </span>
                    </div>

                    {dayBookings.length > 0 ? (
                      <div className="schedule-booking-list">
                        {dayBookings.map(renderBooking)}
                      </div>
                    ) : (
                      <p className="schedule-no-bookings">
                        No bookings scheduled for this date.
                      </p>
                    )}
                  </section>
                );
              })}
            </div>
          )}

          <section className="schedule-selected">
            <div className="schedule-section-heading">
              <div>
                <h3>Selected date</h3>
                <p>{formatDate(selectedDate)}</p>
              </div>

              <strong>
                {selectedBookings.length} bookings
              </strong>
            </div>

            {selectedBookings.length > 0 ? (
              <div className="schedule-booking-list">
                {selectedBookings.map(renderBooking)}
              </div>
            ) : (
              <p className="schedule-no-bookings">
                No bookings scheduled for this date.
              </p>
            )}
          </section>

          <section className="schedule-unscheduled">
            <div className="schedule-section-heading">
              <div>
                <h3>Bookings without a preferred date</h3>
                <p>
                  These bookings have not been assigned a service date.
                </p>
              </div>

              <strong>{unscheduledBookings.length}</strong>
            </div>

            {unscheduledBookings.length > 0 ? (
              <div className="schedule-booking-list">
                {unscheduledBookings.map(renderBooking)}
              </div>
            ) : (
              <p className="schedule-no-bookings">
                All active bookings have a preferred date.
              </p>
            )}
          </section>
        </>
      )}
    </div>
  );
}
