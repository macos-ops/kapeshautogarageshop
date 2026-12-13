
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url || !secretKey) {
    return NextResponse.json(
      {
        connected: false,
        message: "Supabase environment variables are missing.",
      },
      { status: 500 }
    );
  }

  const supabase = createClient(url, secretKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { error } = await supabase
    .from("customers")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Supabase connection test failed:", error.message);

    return NextResponse.json(
      {
        connected: false,
        message: "Database query failed. Check your credentials and customers table.",
      },
      { status: 500 }
    );
  }

  return NextResponse.json({
    connected: true,
    message: "Kapesh Auto Garage is connected to Supabase.",
  });
}
