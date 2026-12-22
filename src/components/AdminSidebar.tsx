
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navigation = [
  {
    heading: "WORKSPACE",
    items: [
      { label: "Dashboard", href: "/admin", icon: "▦" },
      { label: "Bookings", href: "/admin/bookings", icon: "▤" },
    ],
  },
  {
    heading: "WORKSHOP",
    items: [
      { label: "Work Orders", href: "/admin/work-orders", icon: "⚙" },
      { label: "Vehicles", href: "/admin/vehicles", icon: "▰" },
      { label: "Mechanics", href: "/admin/mechanics", icon: "♙" },
      {
        label: "Create Staff Account",
        href: "/admin/mechanics/create",
        icon: "+",
      },
      { label: "Scheduling", href: "/admin/scheduling", icon: "▦" },
    ],
  },
  {
    heading: "MANAGEMENT",
    items: [
      { label: "Customers", href: "/admin/customers", icon: "♧" },
      { label: "Reports", href: "/admin/reports", icon: "▥" },
    ],
  },
];

export default function AdminSidebar({
  email,
}: {
  email: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-brand">
        <div className="admin-brand-icon">K</div>

        <div className="admin-brand-text">
          <strong>KAPESH</strong>
          <small>AUTO GARAGE</small>
        </div>
      </div>

      <div className="admin-sidebar-divider" />

      <div className="admin-sidebar-profile">
        <div className="admin-profile-avatar">O</div>

        <div className="admin-profile-info">
          <strong>Garage Owner</strong>
          <span>Administrator</span>
        </div>

        <span className="admin-online-indicator" />
      </div>

      <nav className="admin-sidebar-navigation">
        {navigation.map((group) => (
          <div className="admin-nav-group" key={group.heading}>
            <p className="admin-nav-heading">{group.heading}</p>

            {group.items.map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname === item.href ||
                    pathname.startsWith(`${item.href}/`);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`admin-nav-link${active ? " active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="admin-nav-icon">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-bottom">
        <Link
          href="/"
          className="admin-sidebar-website"
        >
          <span>↗</span>
          Back to website
        </Link>

        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="admin-sidebar-logout"
          >
            <span>⇥</span>
            Sign out
          </button>
        </form>
      </div>
    </aside>
  );
}
