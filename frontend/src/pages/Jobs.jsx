import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

const emptyForm = { title: "", company: "", location: "", type: "job", description: "", requirements: "", salary: "", applyUrl: "" };

export default function Jobs() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [jobs, setJobs] = useState([]);
  const [applied, setApplied] = useState({});
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(emptyForm);

  const load = () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (type) params.set("type", type);
    api.get(`/jobs/?${params}`).then(r => setJobs(r.jobs)).catch(() => {});
  };

  useEffect(() => { load(); }, [search, type]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handlePost = async (e) => {
    e.preventDefault();
    try {
      await api.post("/jobs/", { ...form, applyUrl: form.applyUrl || undefined });
      toast.success("Job posted!");
      setShowModal(false); setForm(emptyForm); load();
    } catch (err) { toast.error(err.message); }
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this job?")) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success("Job deleted"); load();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <Layout allowedRoles={["student", "alumni", "admin"]}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div className="page-header mb-0">
          <h2>Job Board</h2>
          <p>Opportunities shared by the alumni network</p>
        </div>
        {(user?.role === "alumni" || user?.role === "admin") && (
          <button className="btn btn-primary btn-pill px-4" onClick={() => setShowModal(true)}>Post Opportunity</button>
        )}
      </div>

      <div className="card p-4 mb-4">
        <div className="row g-3">
          <div className="col-md-8">
            <input className="form-control" placeholder="Search by title or company..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="col-md-4">
            <select className="form-select" value={type} onChange={e => setType(e.target.value)}>
              <option value="">All Types</option>
              <option value="job">Full-time Job</option>
              <option value="internship">Internship</option>
            </select>
          </div>
        </div>
      </div>

      <div className="row g-4">
        {jobs.map((job) => (
          <div className="col-lg-6" key={job.id}>
            <div className="card p-4 h-100 hover-lift d-flex flex-column">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-1">{job.title}</h5>
                  <div style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.875rem" }}>{job.company}</div>
                </div>
                <span style={{ background: job.type === "internship" ? "#dbeafe" : "#ede9fe", color: job.type === "internship" ? "#1e40af" : "#5b21b6", fontSize: "0.72rem", fontWeight: 600, padding: "0.3rem 0.75rem", borderRadius: 100, textTransform: "capitalize", whiteSpace: "nowrap" }}>{job.type}</span>
              </div>
              <div className="d-flex gap-4 mb-3" style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                {job.location && <span>{job.location}</span>}
                {job.salary && <span style={{ color: "#10b981" }}>{job.salary}</span>}
              </div>
              <p style={{ fontSize: "0.875rem", color: "var(--text-muted)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden", flex: 1 }}>{job.description}</p>
              <div className="d-flex justify-content-between align-items-center pt-3 mt-2 border-top">
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)" }}>Posted by {job.poster_name}</span>
                <div className="d-flex gap-2">
                  {applied[job.id]
                      ? <span className="btn btn-sm btn-pill" style={{ background: "#d1fae5", color: "#065f46", border: "none", fontWeight: 600, cursor: "default" }}>Applied ✓</span>
                      : <button className="btn btn-sm btn-pill" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }} onClick={() => setApplied(a => ({ ...a, [job.id]: true }))}>Apply Now</button>
                  }
                  {(job.posted_by_id === user?.id || user?.role === "admin") && (
                    <button className="btn btn-sm btn-pill" style={{ background: "#fee2e2", color: "#991b1b", border: "none" }} onClick={() => handleDelete(job.id)}>Delete</button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {jobs.length === 0 && <div className="col-12"><div className="empty-state"><h5>No jobs found</h5></div></div>}
      </div>

      {showModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: "1rem" }}>
          <div className="card p-4" style={{ width: "100%", maxWidth: 640, maxHeight: "90vh", overflowY: "auto" }}>
            <h5 className="fw-bold mb-4">Post an Opportunity</h5>
            <form onSubmit={handlePost}>
              <div className="row g-3">
                <div className="col-md-6"><label className="form-label">Job Title *</label><input className="form-control" value={form.title} onChange={e => set("title", e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Company *</label><input className="form-control" value={form.company} onChange={e => set("company", e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Location</label><input className="form-control" value={form.location} onChange={e => set("location", e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Type *</label><select className="form-select" value={form.type} onChange={e => set("type", e.target.value)}><option value="job">Full-time Job</option><option value="internship">Internship</option></select></div>
                <div className="col-12"><label className="form-label">Description *</label><textarea className="form-control" rows={4} value={form.description} onChange={e => set("description", e.target.value)} required /></div>
                <div className="col-12"><label className="form-label">Requirements</label><textarea className="form-control" rows={2} value={form.requirements} onChange={e => set("requirements", e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Salary</label><input className="form-control" value={form.salary} onChange={e => set("salary", e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Apply URL</label><input className="form-control" type="url" value={form.applyUrl} onChange={e => set("applyUrl", e.target.value)} /></div>
              </div>
              <div className="d-flex gap-2 justify-content-end mt-4">
                <button type="button" className="btn btn-light" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary px-4">Post Job</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
