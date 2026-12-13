
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export type AppRole = "owner" | "staff";

export async function requireRole(allowedRoles: AppRole[]) {
  // Create a Supabase client using the current server session.
  const supabase = await createClient();

  // Verify the user with Supabase Auth.
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/admin/login");
  }

  // Read the user's role from the protected profiles table.
  const {
    data: profile,
    error: profileError,
  } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !allowedRoles.includes(profile.role as AppRole)
  ) {
    redirect("/admin/login");
  }

  return {
    supabase,
    user,
    role: profile.role as AppRole,
  };
}
