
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

export async function POST(request: Request) {
  try {
    // Verify the signed-in user using their server-side session.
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

    // Only an owner can create staff accounts.
    const { data: profile, error: profileError } = await supabase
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

    // Reserve a unique internal email for username-based login.
    const internalEmail = `${username}@staff.kapesh.internal`;

    const { data: existing, error: lookupError } = await supabase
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

    // Create the Auth account using the server-only Admin API.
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

    // Store the account's role and username.
    const { error: insertError } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: created.user.id,
        email: internalEmail,
        username,
        role: "staff",
      });

    if (insertError) {
      // Roll back the Auth account if the profile could not be created.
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
  } catch {
    return NextResponse.json(
      { error: "An unexpected server error occurred." },
      { status: 500 }
    );
  }
}
