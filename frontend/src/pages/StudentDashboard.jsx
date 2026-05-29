import React, { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { Link } from "wouter";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";

export default function StudentDashboard() {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [events, setEvents] = useState([]);
  const [alumniCount, setAlumniCount] = useState(0);

  useEffect(() => {
    api.get("/jobs/").then(r => setJobs(r.jobs?.slice(0, 3) ?? [])).catch(() => {});
    api.get("/events/").then(r => setEvents(r.slice(0, 3))).catch(() => {});
    api.get("/alumni/").then(r => setAlumniCount(r.total ?? 0)).catch(() => {});
  }, []);

  return (
    <Layout allowedRoles={["student"]}>
      <div className="dash-banner">
        <h1>Welcome back, {user?.firstName}</h1>
        <p>Here is what is happening in your network today.</p>
      </div>

      <div className="row g-3 mb-4">
        {[
          { label: "Alumni Network", value: `${alumniCount} Members`, color: "#2563eb", bg: "#eff6ff", href: "/alumni" },
          { label: "Open Opportunities", value: `${jobs.length}+ Jobs`, color: "#10b981", bg: "#d1fae5", href: "/jobs" },
          { label: "Upcoming Events", value: `${events.length} Events`, color: "#8b5cf6", bg: "#ede9fe", href: "/events" },
        ].map((s, i) => (
          <div className="col-md-4" key={i}>
            <Link href={s.href} style={{ textDecoration: "none" }}>
              <div className="stat-card d-flex align-items-center gap-3">
                <div className="stat-icon mb-0" style={{ background: s.bg, color: s.color, flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>{s.label}</div>
                  <div style={{ fontSize: "1.25rem", fontWeight: 700 }}>{s.value}</div>
                </div>
              </div>
            </Link>
          </div>
        ))}
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Recent Job Postings</h5>
            <Link href="/jobs" className="btn btn-sm btn-pill" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }}>View All</Link>
          </div>
          <div className="card">
            {jobs.map((j, i) => (
              <div key={j.id} className={`p-3 d-flex justify-content-between align-items-start ${i < jobs.length - 1 ? "border-bottom" : ""}`}>
                <div>
                  <div className="fw-medium" style={{ fontSize: "0.9rem" }}>{j.title}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{j.company} · {j.location || "Remote"}</div>
                </div>
                <span className="badge" style={{ background: j.type === "internship" ? "#dbeafe" : "#ede9fe", color: j.type === "internship" ? "#1e40af" : "#5b21b6", textTransform: "capitalize" }}>{j.type}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-6">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h5 className="fw-bold mb-0">Upcoming Events</h5>
            <Link href="/events" className="btn btn-sm btn-pill" style={{ background: "#ede9fe", color: "#5b21b6", border: "none", fontWeight: 600 }}>View All</Link>
          </div>
          <div className="card">
            {events.map((ev, i) => (
              <div key={ev.id} className={`p-3 d-flex gap-3 align-items-start ${i < events.length - 1 ? "border-bottom" : ""}`}>
                <div style={{ background: "#eff6ff", borderRadius: 8, padding: "0.4rem 0.75rem", textAlign: "center", minWidth: 52, flexShrink: 0 }}>
                  <div style={{ fontSize: "0.65rem", color: "#ef4444", fontWeight: 700, textTransform: "uppercase" }}>{format(new Date(ev.event_date), "MMM")}</div>
                  <div style={{ fontSize: "1.2rem", fontWeight: 700, lineHeight: 1.2 }}>{format(new Date(ev.event_date), "dd")}</div>
                </div>
                <div>
                  <div className="fw-medium" style={{ fontSize: "0.9rem" }}>{ev.title}</div>
                  <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>{ev.location}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
