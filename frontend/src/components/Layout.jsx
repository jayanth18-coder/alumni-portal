import React, { useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "../hooks/useAuth";

const NAV = {
  student: [
    { icon: "bi-grid-1x2", label: "Dashboard", href: "/dashboard/student" },
    { icon: "bi-people", label: "Browse Alumni", href: "/alumni" },
    { icon: "bi-briefcase", label: "Jobs & Internships", href: "/jobs" },
    { icon: "bi-chat-dots", label: "Messages", href: "/messages" },
    { icon: "bi-calendar-event", label: "Events", href: "/events" },
    { icon: "bi-person-circle", label: "My Profile", href: "/profile" },
  ],
  alumni: [
    { icon: "bi-grid-1x2", label: "Dashboard", href: "/dashboard/alumni" },
    { icon: "bi-person-badge", label: "My Profile", href: "/profile" },
    { icon: "bi-briefcase", label: "Job Board", href: "/jobs" },
    { icon: "bi-chat-dots", label: "Messages", href: "/messages" },
    { icon: "bi-calendar-event", label: "Events", href: "/events" },
  ],
  admin: [
    { icon: "bi-speedometer2", label: "Dashboard", href: "/dashboard/admin" },
    { icon: "bi-people-fill", label: "Manage Users", href: "/admin/users" },
    { icon: "bi-person-plus-fill", label: "Add Alumni", href: "/admin/alumni/add" },
    { icon: "bi-briefcase-fill", label: "Manage Jobs", href: "/admin/jobs" },
    { icon: "bi-calendar-event-fill", label: "Manage Events", href: "/admin/events" },
  ],
};

export function Layout({ children, allowedRoles }) {
  const { user, isAuthenticated, isInitialized, logout } = useAuth();
  const [location, setLocation] = useLocation();

  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated) { setLocation("/login"); return; }
    if (user && allowedRoles && !allowedRoles.includes(user.role)) {
      if (user.role === "admin") setLocation("/dashboard/admin");
      else if (user.role === "alumni") setLocation("/dashboard/alumni");
      else setLocation("/dashboard/student");
    }
  }, [isInitialized, isAuthenticated, user, allowedRoles]);

  if (!isInitialized || !user) {
    return <div className="min-vh-100 d-flex align-items-center justify-content-center"><div className="spinner-border text-primary" /></div>;
  }

  const navItems = NAV[user.role] || [];
  const initials = `${user.firstName[0]}${user.lastName[0]}`;

  const isActive = (href) => {
    if (["/dashboard/student", "/dashboard/alumni", "/dashboard/admin"].includes(href)) return location === href;
    return location.startsWith(href);
  };

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon"></div>
          <span className="brand-name">EWAP</span>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-section-label">Navigation</div>
          {navItems.map(item => (
            <Link key={item.href} href={item.href} className={`nav-item-link ${isActive(item.href) ? "active" : ""}`}>
              <i className={`bi ${item.icon}`} />
              {item.label}
            </Link>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="user-avatar">{initials}</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="user-name text-truncate">{user.firstName} {user.lastName}</div>
              <div className="user-role">{user.role}</div>
            </div>
            <button onClick={logout} style={{ background: "none", border: "none", color: "rgba(255,255,255,0.4)", cursor: "pointer", padding: "4px" }} title="Logout">
              Logout
            </button>
          </div>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">
            {navItems.find(n => isActive(n.href))?.label || "Alumni Portal"}
          </span>
          <div className="ms-auto d-flex align-items-center gap-3">
            <span style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              {new Date().toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" })}
            </span>
            <div className="user-avatar" style={{ width: 32, height: 32, fontSize: "0.75rem", borderRadius: "8px" }}>{initials}</div>
          </div>
        </header>

        <main className="content-area">
          {user.role === "alumni" && user.status === "pending" && (
            <div className="pending-alert">
              <div>
                <strong style={{ fontSize: "0.875rem" }}>Account Pending Approval</strong>
                <p className="mb-0" style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>Your alumni account is under review by an administrator. Some features may be limited.</p>
              </div>
            </div>
          )}
          {children}
        </main>
      </div>
    </div>
  );
}
