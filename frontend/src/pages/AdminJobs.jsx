import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);

  const load = () => api.get("/jobs/").then(r => setJobs(r.jobs)).catch(() => {});
  useEffect(() => { load(); }, []);

  const del = async (id) => {
    if (!confirm("Delete this job?")) return;
    await api.delete(`/jobs/${id}`);
    toast.success("Job deleted"); load();
  };

  return (
    <Layout allowedRoles={["admin"]}>
      <div className="page-header">
        <h2>Manage Job Postings</h2>
        <p>Review and remove job listings</p>
      </div>
      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th className="ps-4">Title</th>
                <th>Company</th>
                <th>Type</th>
                <th>Posted By</th>
                <th>Date</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map(j => (
                <tr key={j.id}>
                  <td className="ps-4 fw-medium">{j.title}</td>
                  <td style={{ color: "var(--text-muted)" }}>{j.company}</td>
                  <td><span className="badge" style={{ background: j.type === "internship" ? "#dbeafe" : "#ede9fe", color: j.type === "internship" ? "#1e40af" : "#5b21b6" }}>{j.type}</span></td>
                  <td style={{ color: "var(--text-muted)" }}>{j.poster_name}</td>
                  <td style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>{format(new Date(j.created_at), "MMM d, yyyy")}</td>
                  <td className="text-end pe-4">
                    <button className="btn btn-sm" style={{ background: "#fee2e2", color: "#991b1b", border: "none" }} onClick={() => del(j.id)}>Delete</button>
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
