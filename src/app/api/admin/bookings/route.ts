
import { NextResponse } from "next/server";
import { createClient as createServerClient } from "@/lib/supabase/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SECRET_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

async function verifyOwner() {
  const supabase = await createServerClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    console.error("Owner authentication failed:", authError);

    return { authorized: false as const, status: 401 };
  }

  console.log("ADMIN API AUTH CHECK:", {
    userId: user.id,
    email: user.email,
  });

  // Verify the user's role using the server admin client.
  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Owner profile lookup failed:", profileError);

    return { authorized: false as const, status: 403 };
  }

  if (profile?.role !== "owner") {
    console.error(
      "Owner access denied. Role:",
      profile?.role ?? "missing"
    );

    return { authorized: false as const, status: 403 };
  }

  return { authorized: true as const };
}

export async function GET() {
  try {
    const access = await verifyOwner();

    if (!access.authorized) {
      return NextResponse.json(
        { error: "Owner access required." },
        { status: access.status }
      );
    }

    const [bookingsResult, staffResult] = await Promise.all([
      supabaseAdmin
        .from("bookings")
        .select(`
          id,
          service_requested,
          problem_description,
          preferred_date,
          status,
          repair_progress,
          assigned_to,
          created_at,
          customers (full_name, phone, email),
          vehicles (registration, make, model, year)
        `)
        .order("created_at", { ascending: false }),

      supabaseAdmin
        .from("profiles")
        .select("id, username")
        .eq("role", "staff")
        .order("username", { ascending: true }),
    ]);

    if (bookingsResult.error || staffResult.error) {
      console.error(
        "Owner bookings load failed:",
        bookingsResult.error ?? staffResult.error
      );

      return NextResponse.json(
        { error: "Could not load bookings or staff accounts." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      bookings: bookingsResult.data ?? [],
      staff: staffResult.data ?? [],
    });
  } catch (error) {
    console.error("Owner bookings API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const access = await verifyOwner();

    if (!access.authorized) {
      return NextResponse.json(
        { error: "Owner access required." },
        { status: access.status }
      );
    }

    const body = await request.json();

    const bookingId =
      typeof body.bookingId === "string" ? body.bookingId : "";

    const action =
      typeof body.action === "string" ? body.action : "";

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        bookingId
      )
    ) {
      return NextResponse.json(
        { error: "A valid booking ID is required." },
        { status: 400 }
      );
    }

    // Assign a booking to a staff member.
    if (action === "assign") {
      const staffId =
        typeof body.staffId === "string" ? body.staffId : "";

      if (!staffId) {
        return NextResponse.json(
          { error: "Choose a staff member." },
          { status: 400 }
        );
      }

      const { data: staff, error: staffError } = await supabaseAdmin
        .from("profiles")
        .select("id, role")
        .eq("id", staffId)
        .maybeSingle();

      if (staffError || !staff || staff.role !== "staff") {
        return NextResponse.json(
          { error: "The selected staff account was not found." },
          { status: 400 }
        );
      }

      const { data: booking, error: updateError } = await supabaseAdmin
        .from("bookings")
        .update({ assigned_to: staffId })
        .eq("id", bookingId)
        .select("id")
        .maybeSingle();

      if (updateError) {
        console.error("Booking assignment failed:", updateError);

        return NextResponse.json(
          { error: "Could not assign this booking." },
          { status: 500 }
        );
      }

      if (!booking) {
        return NextResponse.json(
          { error: "Booking not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: "Job assigned successfully.",
      });
    }

    // Update booking status.
    if (action === "status") {
      const allowedStatuses = [
        "pending",
        "confirmed",
        "cancelled",
        "completed",
      ];

      const status =
        typeof body.status === "string" ? body.status : "";

      if (!allowedStatuses.includes(status)) {
        return NextResponse.json(
          { error: "Invalid booking status." },
          { status: 400 }
        );
      }

      const { data: booking, error: updateError } = await supabaseAdmin
        .from("bookings")
        .update({ status })
        .eq("id", bookingId)
        .select("id")
        .maybeSingle();

      if (updateError) {
        console.error("Booking status update failed:", updateError);

        return NextResponse.json(
          { error: "Could not update the booking status." },
          { status: 500 }
        );
      }

      if (!booking) {
        return NextResponse.json(
          { error: "Booking not found." },
          { status: 404 }
        );
      }

      return NextResponse.json({
        message: "Booking status updated successfully.",
      });
    }

    return NextResponse.json(
      { error: "Unsupported booking action." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Owner bookings API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
