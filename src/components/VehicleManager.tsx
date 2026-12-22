
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Vehicle = {
  id: string;
  registration: string | null;
  make: string | null;
  model: string | null;
  year: number | null;
  mileage: number | null;
  created_at: string | null;
};

type Customer = {
  id: string;
  full_name: string | null;
  phone: string | null;
  email: string | null;
  vehicles: Vehicle[] | null;
};

export default function VehicleManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/admin/customers", {
        cache: "no-store",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Could not load vehicles.");
      }

      setCustomers(result.customers ?? []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVehicles();
  }, [loadVehicles]);

  const vehicles = useMemo(() => {
    return customers.flatMap((customer) =>
      (customer.vehicles ?? []).map((vehicle) => ({
        ...vehicle,
        customerName: customer.full_name || "Unknown customer",
        customerPhone: customer.phone || "No phone",
        customerEmail: customer.email || "No email",
      }))
    );
  }, [customers]);

  const filteredVehicles = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return vehicles;

    return vehicles.filter((vehicle) =>
      [
        vehicle.registration,
        vehicle.make,
        vehicle.model,
        vehicle.year,
        vehicle.mileage,
        vehicle.customerName,
        vehicle.customerPhone,
        vehicle.customerEmail,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [vehicles, search]);

  return (
    <div className="vehicle-manager">
      <div className="vehicle-manager-header">
        <div>
          <h2>Vehicle Directory</h2>
          <p>All vehicles registered by your garage customers.</p>
        </div>

        <button
          type="button"
          onClick={loadVehicles}
          disabled={loading}
          className="vehicle-refresh-button"
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      <div className="vehicle-summary">
        <div className="vehicle-summary-card">
          <span>Total registered vehicles</span>
          <strong>{vehicles.length}</strong>
        </div>

        <div className="vehicle-summary-card">
          <span>Customers with vehicles</span>
          <strong>
            {customers.filter((customer) => (customer.vehicles ?? []).length > 0).length}
          </strong>
        </div>
      </div>

      <div className="vehicle-search">
        <input
          type="search"
          placeholder="Search registration, make, model or customer..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </div>

      {error && (
        <div className="vehicle-error">
          {error}
          <button type="button" onClick={loadVehicles}>
            Try again
          </button>
        </div>
      )}

      {loading ? (
        <div className="vehicle-empty">Loading vehicle records...</div>
      ) : !error && filteredVehicles.length === 0 ? (
        <div className="vehicle-empty">
          {vehicles.length === 0
            ? "No registered vehicles found."
            : "No vehicles match your search."}
        </div>
      ) : (
        <div className="vehicle-table-wrapper">
          <table className="vehicle-table">
            <thead>
              <tr>
                <th>Vehicle</th>
                <th>Registration</th>
                <th>Customer</th>
                <th>Year</th>
                <th>Mileage</th>
              </tr>
            </thead>

            <tbody>
              {filteredVehicles.map((vehicle) => (
                <tr key={vehicle.id}>
                  <td>
                    <strong>
                      {[vehicle.make, vehicle.model]
                        .filter(Boolean)
                        .join(" ") || "Unknown vehicle"}
                    </strong>
                  </td>

                  <td>
                    <span className="vehicle-registration">
                      {vehicle.registration || "Not provided"}
                    </span>
                  </td>

                  <td>
                    <div className="vehicle-customer">
                      <strong>{vehicle.customerName}</strong>
                      <span>{vehicle.customerPhone}</span>
                      <span>{vehicle.customerEmail}</span>
                    </div>
                  </td>

                  <td>{vehicle.year ?? "—"}</td>

                  <td>
                    {vehicle.mileage != null
                      ? `${vehicle.mileage.toLocaleString()} km`
                      : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="vehicle-results-count">
        Showing {filteredVehicles.length} of {vehicles.length} vehicles
      </div>
    </div>
  );
}
