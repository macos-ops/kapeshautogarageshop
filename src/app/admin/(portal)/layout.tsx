
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { requireRole } from "@/lib/supabase/authorization";
import AdminSidebar from "@/components/AdminSidebar";

function LoadingPortal() {
  return (
    <div className="admin-loading">
      <div className="admin-loading-content">
        <div className="admin-loading-logo">K</div>
        <p>Loading Kapesh Owner Portal...</p>
      </div>
    </div>
  );
}

async function ProtectedPortal({
  children,
}: {
  children: ReactNode;
}) {
  await connection();

  const { user } = await requireRole(["owner"]);

  return (
    <main className="admin-layout">
      <AdminSidebar email={user.email ?? ""} />

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb">
            <span>Kapesh Auto Garage</span>
            <span className="admin-breadcrumb-separator">/</span>
            <strong>Owner Portal</strong>
          </div>

          <div className="admin-topbar-account">
            <div className="admin-topbar-avatar">O</div>

            <div className="admin-topbar-user">
              <strong>Garage Owner</strong>
              <span>{user.email}</span>
            </div>

            <span className="admin-owner-badge">
              OWNER
            </span>
          </div>
        </header>

        <div className="admin-content">
          {children}

          <footer className="admin-footer">
            <span>© {new Date().getFullYear()} Kapesh Auto Garage</span>
            <span>Garage Management System</span>
          </footer>
        </div>
      </div>
    </main>
  );
}

export default function AdminPortalLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<LoadingPortal />}>
      <ProtectedPortal>{children}</ProtectedPortal>
    </Suspense>
  );
}
