import React, { useState } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { useLocation } from "wouter";
import toast from "react-hot-toast";

export default function AdminAddAlumni() {
  const [, setLocation] = useLocation();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", password: "alumni123", company: "", role: "", location: "", department: "", graduationYear: "", experience: "", bio: "" });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/auth/register", {
        firstName: form.firstName, lastName: form.lastName,
        email: form.email, password: form.password, role: "alumni",
      });
      toast.success("Alumni added successfully");
      setLocation("/admin/users");
    } catch (err) {
      toast.error(err.message);
    } finally { setSaving(false); }
  };

  return (
    <Layout allowedRoles={["admin"]}>
      <div className="page-header">
        <h2>Add New Alumni</h2>
        <p>Manually register an alumni member to the portal</p>
      </div>
      <div className="card">
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              <div className="col-md-6"><label className="form-label">First Name *</label><input className="form-control" value={form.firstName} onChange={e => set("firstName", e.target.value)} required /></div>
              <div className="col-md-6"><label className="form-label">Last Name *</label><input className="form-control" value={form.lastName} onChange={e => set("lastName", e.target.value)} required /></div>
              <div className="col-md-6"><label className="form-label">Email Address *</label><input className="form-control" type="email" value={form.email} onChange={e => set("email", e.target.value)} required /></div>
              <div className="col-md-6"><label className="form-label">Password</label><input className="form-control" type="password" value={form.password} onChange={e => set("password", e.target.value)} minLength={6} required /></div>
              <div className="col-md-6"><label className="form-label">Company</label><input className="form-control" value={form.company} onChange={e => set("company", e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label">Job Title</label><input className="form-control" value={form.role} onChange={e => set("role", e.target.value)} /></div>
              <div className="col-md-6"><label className="form-label">Location</label><input className="form-control" value={form.location} onChange={e => set("location", e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label">Department</label><input className="form-control" value={form.department} onChange={e => set("department", e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label">Graduation Year</label><input className="form-control" type="number" value={form.graduationYear} onChange={e => set("graduationYear", e.target.value)} /></div>
              <div className="col-md-4"><label className="form-label">Years of Experience</label><input className="form-control" type="number" value={form.experience} onChange={e => set("experience", e.target.value)} /></div>
              <div className="col-12"><label className="form-label">Bio</label><textarea className="form-control" rows={3} value={form.bio} onChange={e => set("bio", e.target.value)} /></div>
            </div>
            <div className="d-flex gap-3 justify-content-end mt-4 pt-3 border-top">
              <button type="button" className="btn btn-light px-4" onClick={() => setLocation("/admin/users")}>Cancel</button>
              <button type="submit" className="btn btn-primary px-5" disabled={saving}>
                {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                Add Alumni
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
