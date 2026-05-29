import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function MyProfile() {
  const { user } = useAuth();
  const isAlumni = user?.role === "alumni";
  const [form, setForm] = useState({});
  const [tags, setTags] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    if (isAlumni) {
      api.get("/alumni/profile").then(p => {
        setForm({ company: p.company || "", role: p.role || "", location: p.location || "", bio: p.bio || "", experience: p.experience || "", linkedinUrl: p.linkedin_url || "", graduationYear: p.graduation_year || "", department: p.department || "" });
        setTags((p.skills || []).join(", "));
      }).catch(() => {});
    } else {
      api.get("/students/profile").then(p => {
        setForm({ course: p.course || "", department: p.department || "", year: p.year || "", bio: p.bio || "" });
        setTags((p.interests || []).join(", "));
      }).catch(() => {});
    }
  }, [user]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const tagList = tags.split(",").map(s => s.trim()).filter(Boolean);
      if (isAlumni) await api.put("/alumni/profile", { ...form, skills: tagList });
      else await api.put("/students/profile", { ...form, interests: tagList });
      toast.success("Profile updated!");
    } catch (err) {
      toast.error(err.message);
    } finally { setSaving(false); }
  };

  return (
    <Layout allowedRoles={["student", "alumni"]}>
      <div className="page-header">
        <h2>My Profile</h2>
        <p>Manage your personal and professional information</p>
      </div>
      <div className="card">
        <div className="card-body p-4 p-md-5">
          <div className="d-flex align-items-center gap-4 mb-5 pb-4 border-bottom">
            <div style={{ width: 80, height: 80, borderRadius: 16, background: "linear-gradient(135deg, var(--primary), #7c3aed)", display: "flex", alignItems: "center", justifyContent: "center", color: "white", fontSize: "1.75rem", fontWeight: 700, flexShrink: 0 }}>
              {user?.firstName[0]}{user?.lastName[0]}
            </div>
            <div>
              <h3 className="fw-bold mb-1">{user?.firstName} {user?.lastName}</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "0.5rem", fontSize: "0.875rem" }}>{user?.email}</p>
              <span className={`role-tag role-${user?.role}`}>{user?.role}</span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {isAlumni ? (
              <div className="row g-4 mb-4">
                {[
                  { label: "Company", key: "company" }, { label: "Job Title", key: "role" },
                  { label: "Location", key: "location" }, { label: "LinkedIn URL", key: "linkedinUrl", type: "url" },
                  { label: "Department", key: "department" }, { label: "Graduation Year", key: "graduationYear", type: "number" },
                  { label: "Years of Experience", key: "experience", type: "number" },
                ].map(f => (
                  <div className="col-md-6" key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-control" type={f.type || "text"} value={form[f.key] || ""} onChange={e => set(f.key, e.target.value)} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="row g-4 mb-4">
                {[
                  { label: "Course / Major", key: "course" }, { label: "Department", key: "department" },
                  { label: "Current Year", key: "year", type: "number" },
                ].map(f => (
                  <div className="col-md-6" key={f.key}>
                    <label className="form-label">{f.label}</label>
                    <input className="form-control" type={f.type || "text"} value={form[f.key] || ""} onChange={e => set(f.key, e.target.value)} />
                  </div>
                ))}
              </div>
            )}
            <div className="mb-4">
              <label className="form-label">Bio</label>
              <textarea className="form-control" rows={4} value={form.bio || ""} onChange={e => set("bio", e.target.value)} />
            </div>
            <div className="mb-5">
              <label className="form-label">{isAlumni ? "Skills" : "Interests"} (comma separated)</label>
              <input className="form-control" value={tags} onChange={e => setTags(e.target.value)} placeholder="e.g. React, Python, Marketing" />
            </div>
            <div className="d-flex justify-content-end">
              <button type="submit" className="btn btn-primary btn-pill px-5" disabled={saving}>
                {saving ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
