
"use client";

import { useEffect, useState, type FormEvent } from "react";

export default function BookingForm() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [reference, setReference] = useState("");
  const [minDate, setMinDate] = useState("");

  useEffect(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    setMinDate(`${year}-${month}-${day}`);
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setMessage("");
    setSuccess(false);
    setReference("");

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      fullName: String(formData.get("fullName") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      email: String(formData.get("email") ?? ""),
      registration: String(formData.get("registration") ?? ""),
      make: String(formData.get("make") ?? ""),
      model: String(formData.get("model") ?? ""),
      serviceRequested: String(formData.get("serviceRequested") ?? ""),
      preferredDate: String(formData.get("preferredDate") ?? ""),
      problemDescription: String(formData.get("problemDescription") ?? ""),
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Booking failed. Please try again.");
      }

      setSuccess(true);
      setMessage(result.message || "Your booking request was submitted.");
      setReference(result.bookingId || "");
      form.reset();
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof Error
          ? error.message
          : "Could not submit your booking. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="booking" className="booking-section">
      <div className="booking-heading">
        <span className="eyebrow">BOOK A SERVICE</span>
        <h2>
          Let&apos;s get your vehicle <span>back on the road.</span>
        </h2>
        <p>
          Tell us about your vehicle and the service you need. Our team will
          review your request.
        </p>
      </div>

      <form className="booking-form" onSubmit={handleSubmit}>
        <h3>Your contact details</h3>

        <div className="form-grid">
          <label>
            Full name *
            <input
              name="fullName"
              required
              maxLength={100}
              autoComplete="name"
              placeholder="Your full name"
            />
          </label>

          <label>
            Phone number *
            <input
              name="phone"
              type="tel"
              required
              maxLength={30}
              autoComplete="tel"
              placeholder="e.g. 07XX XXX XXX"
            />
          </label>

          <label>
            Email address
            <input
              name="email"
              type="email"
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
            />
          </label>
        </div>

        <h3>Your vehicle</h3>

        <div className="form-grid">
          <label>
            Registration number *
            <input
              name="registration"
              required
              maxLength={30}
              placeholder="e.g. KDA 123A"
            />
          </label>

          <label>
            Vehicle make
            <input name="make" maxLength={80} placeholder="e.g. Toyota" />
          </label>

          <label>
            Vehicle model
            <input name="model" maxLength={80} placeholder="e.g. Corolla" />
          </label>
        </div>

        <h3>Service details</h3>

        <div className="form-grid">
          <label>
            Service required *
            <select name="serviceRequested" required defaultValue="">
              <option value="" disabled>
                Select a service
              </option>
              <option value="General servicing">General servicing</option>
              <option value="Engine diagnostics and repair">
                Engine diagnostics and repair
              </option>
              <option value="Brake inspection and repair">
                Brake inspection and repair
              </option>
              <option value="Suspension and steering">
                Suspension and steering
              </option>
              <option value="Electrical repairs">Electrical repairs</option>
              <option value="Oil and filter change">
                Oil and filter change
              </option>
              <option value="Other">Other service</option>
            </select>
          </label>

          <label>
            Preferred date
            <input
              type="date"
              name="preferredDate"
              min={minDate || undefined}
            />
          </label>
        </div>

        <label className="full-width-field">
          Describe the problem (optional)
          <textarea
            name="problemDescription"
            rows={4}
            maxLength={2000}
            placeholder="Describe any symptoms or repairs needed..."
          />
        </label>

        {message && (
          <div
            className={`booking-message ${success ? "success" : "error"}`}
            role="status"
          >
            {message}
            {success && reference && (
              <p>
                Booking reference: <strong>{reference}</strong>
              </p>
            )}
          </div>
        )}

        <button className="booking-submit" type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit booking request"}
        </button>

        <p className="form-note">
          Your request will be marked as pending until the garage confirms it.
        </p>
      </form>
    </section>
  );
}
