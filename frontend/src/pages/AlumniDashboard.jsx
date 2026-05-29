import React, { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { Link } from "wouter";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";

export default function AlumniDashboard() {
  const { user } = useAuth();
  const [myJobsCount, setMyJobsCount] = useState(0);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    api.get("/alumni/profile").then(setProfile).catch(() => {});
    api.get("/jobs/").then(r => {
      const mine = (r.jobs ?? []).filter(j => j.posted_by_id === user?.id);
      setMyJobsCount(mine.length);
    }).catch(() => {});
  }, [user]);

  return (
    <Layout allowedRoles={["alumni"]}>
      <div className="dash-banner">
        <h1>Hello, {user?.firstName}</h1>
        <p>Thank you for staying connected with your alma mater.</p>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-6">
          <div className="card p-4 d-flex flex-row align-items-center gap-4 hover-lift">
            <div style={{ width: 56, height: 56, borderRadius: 12, background: "#eff6ff", flexShrink: 0 }} />
            <div>
              <h5 className="fw-bold mb-1">Your Profile</h5>
              <p className="mb-2" style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Status: <span className={`badge status-${profile?.status || user?.status || "pending"}`} style={{ textTransform: "capitalize" }}>{profile?.status || user?.status || "Pending"}</span>
              </p>
              <Link href="/profile" className="btn btn-sm btn-pill" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }}>Update Profile</Link>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-4 d-flex flex-row align-items-center gap-4 hover-lift">
            <div style={{ width: 56, height: 56, borderRadius: 12, background: "#fef3c7", flexShrink: 0 }} />
            <div>
              <h5 className="fw-bold mb-1">Job Postings</h5>
              <p className="mb-2" style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>You have posted {myJobsCount} opportunities.</p>
              <Link href="/jobs" className="btn btn-sm btn-pill" style={{ background: "#fef3c7", color: "#92400e", border: "none", fontWeight: 600 }}>Manage Postings</Link>
            </div>
          </div>
        </div>
      </div>

      <div className="card p-4">
        <h5 className="fw-bold mb-4">Ways to give back</h5>
        <div className="row g-4 text-center">
          {[
            { color: "#2563eb", bg: "#eff6ff", title: "Mentor Students", desc: "Respond to students seeking career advice.", href: "/messages", link: "Go to Messages" },
            { color: "#10b981", bg: "#d1fae5", title: "Share Opportunities", desc: "Post jobs or internships at your company.", href: "/jobs", link: "Post a Job" },
            { color: "#8b5cf6", bg: "#ede9fe", title: "Attend Events", desc: "Join networking events and career fairs.", href: "/events", link: "View Events" },
          ].map((item, i) => (
            <div className="col-md-4" key={i}>
              <div style={{ width: 52, height: 52, borderRadius: 12, background: item.bg, margin: "0 auto 1rem" }} />
              <h6 className="fw-bold">{item.title}</h6>
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>{item.desc}</p>
              <Link href={item.href} style={{ color: item.color, fontWeight: 600, fontSize: "0.82rem", textDecoration: "none" }}>{item.link} &rarr;</Link>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
}
