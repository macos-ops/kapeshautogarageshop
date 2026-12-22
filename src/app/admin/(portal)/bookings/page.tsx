
import BookingManager from "@/components/BookingManager";

export default function AdminBookingsPage() {
  return (
    <>
      <div className="admin-page-heading">
        <div>
          <p className="admin-eyebrow">GARAGE OPERATIONS</p>
          <h1>Bookings</h1>
          <p>
            Review customer bookings, assign mechanics and manage booking
            statuses.
          </p>
        </div>
      </div>

      <section className="admin-module-section">
        <BookingManager />
      </section>
    </>
  );
}
