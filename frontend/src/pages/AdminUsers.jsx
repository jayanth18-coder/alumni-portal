import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { format } from "date-fns";
import toast from "react-hot-toast";
import { Link } from "wouter";

export default function AdminUsers() {
  const [users, setUsers] = useState([]);

  const load = () => api.get("/admin/users").then(setUsers).catch(() => {});
  useEffect(() => { load(); }, []);

  const approve = async (id) => { await api.put(`/admin/users/${id}/approve`, {}); toast.success("User approved"); load(); };
  const reject = async (id) => { if (!confirm("Reject?")) return; await api.put(`/admin/users/${id}/reject`, {}); toast.success("User rejected"); load(); };
  const del = async (id) => { if (!confirm("Delete permanently?")) return; await api.delete(`/admin/users/${id}`); toast.success("User deleted"); load(); };

  return (
    <Layout allowedRoles={["admin"]}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div className="page-header mb-0">
          <h2>User Management</h2>
          <p>Manage all registered students and alumni</p>
        </div>
        <Link href="/admin/alumni/add" className="btn btn-primary btn-pill px-4">Add Alumni</Link>
      </div>

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th className="ps-4">Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Joined</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id}>
                  <td className="ps-4 fw-medium">{u.first_name} {u.last_name}</td>
                  <td style={{ color: "var(--text-muted)" }}>{u.email}</td>
                  <td><span className={`role-tag role-${u.role}`}>{u.role}</span></td>
                  <td><span className={`badge status-${u.status}`} style={{ textTransform: "capitalize" }}>{u.status}</span></td>
                  <td style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{format(new Date(u.created_at), "MMM d, yyyy")}</td>
                  <td className="text-end pe-4">
                    <div className="d-flex justify-content-end gap-2">
                      {u.status === "pending" && u.role === "alumni" && (
                        <>
                          <button className="btn btn-sm" style={{ background: "#d1fae5", color: "#065f46", border: "none" }} onClick={() => approve(u.id)}>Approve</button>
                          <button className="btn btn-sm" style={{ background: "#fef3c7", color: "#92400e", border: "none" }} onClick={() => reject(u.id)}>Reject</button>
                        </>
                      )}
                      <button className="btn btn-sm" style={{ background: "#fee2e2", color: "#991b1b", border: "none" }} onClick={() => del(u.id)}>Delete</button>
                    </div>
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
