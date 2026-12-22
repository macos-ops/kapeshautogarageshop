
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

  const { data: profile, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (error || profile?.role !== "owner") {
    return { authorized: false as const, status: 403 };
  }

  return { authorized: true as const };
}

// GET: Retrieve the staff directory.
export async function GET() {
  const access = await verifyOwner();

  if (!access.authorized) {
    return NextResponse.json(
      { error: "Owner access required." },
      { status: access.status }
    );
  }

  try {
    const { data: staff, error } = await supabaseAdmin
      .from("profiles")
      .select("id, username, role")
      .eq("role", "staff")
      .order("username", { ascending: true });

    if (error) {
      console.error("Staff directory error:", error);

      return NextResponse.json(
        { error: "Could not load staff directory." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      staff: staff ?? [],
    });
  } catch (error) {
    console.error("Staff directory API error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}

// POST: Create a new staff account.
export async function POST(request: Request) {
  try {
    const supabase = await createServerClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Please sign in first." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (profileError || profile?.role !== "owner") {
      return NextResponse.json(
        { error: "Owner access required." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";

    const password =
      typeof body.password === "string" ? body.password : "";

    if (!/^[a-z0-9_]{3,30}$/.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–30 characters using letters, numbers, or underscores.",
        },
        { status: 400 }
      );
    }

    if (password.length < 12 || password.length > 72) {
      return NextResponse.json(
        { error: "Use a password between 12 and 72 characters." },
        { status: 400 }
      );
    }

    const internalEmail = `${username}@staff.kapesh.internal`;

    const { data: existing, error: lookupError } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .ilike("username", username)
      .maybeSingle();

    if (lookupError) {
      return NextResponse.json(
        { error: "Could not verify username availability." },
        { status: 500 }
      );
    }

    if (existing) {
      return NextResponse.json(
        { error: "That username is already taken." },
        { status: 409 }
      );
    }

    const { data: created, error: createError } =
      await supabaseAdmin.auth.admin.createUser({
        email: internalEmail,
        password,
        email_confirm: true,
        user_metadata: { username },
      });

    if (createError || !created.user) {
      return NextResponse.json(
        { error: createError?.message ?? "Could not create account." },
        { status: 400 }
      );
    }

    const { error: insertError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: created.user.id,
        email: internalEmail,
        username,
        role: "staff",
      });

    if (insertError) {
      await supabaseAdmin.auth.admin.deleteUser(created.user.id);

      return NextResponse.json(
        { error: "Could not save the staff profile." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Staff account created successfully.",
        staff: {
          id: created.user.id,
          username,
          role: "staff",
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Staff creation error:", error);

    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
