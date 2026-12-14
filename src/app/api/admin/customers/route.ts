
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
  // Authenticate before accessing customer records.
  // Do not wrap this section in a catch block.
  const access = await verifyOwner();

  if (!access.authorized) {
    return NextResponse.json(
      { error: "Owner access required." },
      { status: access.status }
    );
  }

  try {
    const { data: customers, error } = await supabaseAdmin
      .from("customers")
      .select(`
        id,
        full_name,
        phone,
        email,
        created_at,
        vehicles (
          id,
          registration,
          make,
          model,
          year,
          mileage,
          created_at
        ),
        bookings (
          id,
          service_requested,
          problem_description,
          preferred_date,
          status,
          repair_progress,
          vehicle_id,
          assigned_to,
          created_at,
          vehicles (
            registration,
            make,
            model,
            year
          )
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Customer management load failed:", error);

      return NextResponse.json(
        { error: "Could not load customer records." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      customers: customers ?? [],
    });
  } catch (error) {
    console.error("Customer API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
