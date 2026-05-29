import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  const load = () => api.get("/admin/stats").then(setStats).catch(() => {});
  useEffect(() => { load(); }, []);

  const approve = async (id) => { await api.put(`/admin/users/${id}/approve`, {}); toast.success("User approved"); load(); };
  const reject = async (id) => { if (!confirm("Reject this user?")) return; await api.put(`/admin/users/${id}/reject`, {}); toast.success("User rejected"); load(); };

  if (!stats) return <Layout allowedRoles={["admin"]}><div className="p-4">Loading...</div></Layout>;

  const statCards = [
    { label: "Total Students", value: stats.totalStudents, color: "#2563eb", bg: "#eff6ff" },
    { label: "Total Alumni", value: stats.totalAlumni, color: "#10b981", bg: "#d1fae5" },
    { label: "Pending Approvals", value: stats.pendingAlumni, color: "#f59e0b", bg: "#fef3c7" },
    { label: "Active Jobs", value: stats.totalJobs, color: "#8b5cf6", bg: "#ede9fe" },
    { label: "Events", value: stats.totalEvents, color: "#ef4444", bg: "#fee2e2" },
  ];

  return (
    <Layout allowedRoles={["admin"]}>
      <div className="dash-banner">
        <h1>Admin Dashboard</h1>
        <p>System overview and pending actions</p>
      </div>

      <div className="row g-3 mb-4">
        {statCards.map((s, i) => (
          <div className="col-6 col-lg" key={i}>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: s.bg, color: s.color }} />
              <div style={{ fontSize: "1.75rem", fontWeight: 700, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.25rem" }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header px-4 py-3">
          <h5 className="mb-0 fw-bold">Recent Registrations</h5>
        </div>
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th className="ps-4">Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Joined</th>
                <th>Status</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentRegistrations?.map(u => (
                <tr key={u.id}>
                  <td className="ps-4 fw-medium">{u.first_name} {u.last_name}</td>
                  <td style={{ color: "var(--text-muted)" }}>{u.email}</td>
                  <td><span className={`role-tag role-${u.role}`}>{u.role}</span></td>
                  <td style={{ color: "var(--text-muted)" }}>{format(new Date(u.created_at), "MMM d, yyyy")}</td>
                  <td><span className={`badge status-${u.status}`} style={{ textTransform: "capitalize" }}>{u.status}</span></td>
                  <td className="text-end pe-4">
                    {u.status === "pending" && u.role === "alumni" && (
                      <div className="d-flex justify-content-end gap-2">
                        <button className="btn btn-sm" style={{ background: "#d1fae5", color: "#065f46", border: "none" }} onClick={() => approve(u.id)}>Approve</button>
                        <button className="btn btn-sm" style={{ background: "#fee2e2", color: "#991b1b", border: "none" }} onClick={() => reject(u.id)}>Reject</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
