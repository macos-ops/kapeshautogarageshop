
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
    return { authorized: false as const, status: 401 };
  }

  const { data: profile, error: profileError } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || profile?.role !== "owner") {
    return { authorized: false as const, status: 403 };
  }

  return { authorized: true as const };
}

export async function GET() {
  // Keep authentication outside the try/catch so Next.js can
  // handle dynamic request data such as cookies correctly.
  const access = await verifyOwner();

  if (!access.authorized) {
    return NextResponse.json(
      { error: "Owner access required." },
      { status: access.status }
    );
  }

  try {
    const [
      customersResult,
      bookingsResult,
      pendingResult,
      confirmedResult,
      activeRepairsResult,
      readyResult,
      completedResult,
      recentResult,
    ] = await Promise.all([
      supabaseAdmin
        .from("customers")
        .select("id", { count: "exact", head: true }),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true }),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "pending"),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "confirmed"),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .in("repair_progress", ["in_progress", "waiting_for_parts"]),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("repair_progress", "ready_for_pickup"),

      supabaseAdmin
        .from("bookings")
        .select("id", { count: "exact", head: true })
        .eq("status", "completed"),

      supabaseAdmin
        .from("bookings")
        .select(`
          id,
          service_requested,
          status,
          repair_progress,
          created_at,
          customers (
            full_name,
            phone
          ),
          vehicles (
            registration,
            make,
            model
          )
        `)
        .order("created_at", { ascending: false })
        .limit(8),
    ]);

    const results = [
      customersResult,
      bookingsResult,
      pendingResult,
      confirmedResult,
      activeRepairsResult,
      readyResult,
      completedResult,
      recentResult,
    ];

    const failedResult = results.find((result) => result.error);

    if (failedResult?.error) {
      console.error("Garage overview load failed:", failedResult.error);

      return NextResponse.json(
        { error: "Could not load garage overview." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      statistics: {
        totalCustomers: customersResult.count ?? 0,
        totalBookings: bookingsResult.count ?? 0,
        pendingBookings: pendingResult.count ?? 0,
        confirmedBookings: confirmedResult.count ?? 0,
        activeRepairs: activeRepairsResult.count ?? 0,
        readyForPickup: readyResult.count ?? 0,
        completedRepairs: completedResult.count ?? 0,
      },
      recentBookings: recentResult.data ?? [],
    });
  } catch (error) {
    console.error("Garage overview API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
