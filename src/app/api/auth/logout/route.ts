
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout failed:", error);

      return NextResponse.redirect(
        new URL("/", request.url),
        303
      );
    }

    return NextResponse.redirect(
      new URL("/", request.url),
      303
    );
  } catch (error) {
    console.error("Logout API error:", error);

    return NextResponse.redirect(
      new URL("/", request.url),
      303
    );
  }
}
