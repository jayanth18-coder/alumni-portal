import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { Link } from "wouter";
import { api } from "../lib/api";

export default function AlumniDirectory() {
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("");
  const [location, setLocation] = useState("");
  const [alumni, setAlumni] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (company) params.set("company", company);
    if (location) params.set("location", location);
    api.get(`/alumni/?${params}`).then(r => setAlumni(r.alumni)).catch(() => {});
  }, [search, company, location]);

  return (
    <Layout allowedRoles={["student", "alumni", "admin"]}>
      <div className="page-header">
        <h2>Alumni Directory</h2>
        <p>Connect with graduates from around the world</p>
      </div>

      <div className="card p-4 mb-4">
        <div className="row g-3">
          {[
            { placeholder: "Search by name or keyword...", value: search, set: setSearch },
            { placeholder: "Filter by company...", value: company, set: setCompany },
            { placeholder: "Filter by location...", value: location, set: setLocation },
          ].map((f, i) => (
            <div className="col-md-4" key={i}>
              <input className="form-control" placeholder={f.placeholder} value={f.value} onChange={e => f.set(e.target.value)} />
            </div>
          ))}
        </div>
      </div>

      <div className="row g-4">
        {alumni.map((a) => (
          <div className="col-md-6 col-lg-4 col-xl-3" key={a.id}>
            <div className="alumni-card">
              <div className="alumni-avatar-lg">{a.first_name[0]}{a.last_name[0]}</div>
              <h5 className="fw-bold mb-1">{a.first_name} {a.last_name}</h5>
              <p style={{ color: "var(--primary)", fontSize: "0.82rem", fontWeight: 600, marginBottom: "0.25rem" }}>{a.role || "Professional"}</p>
              <p style={{ color: "var(--text-muted)", fontSize: "0.8rem", marginBottom: "0.75rem" }}>{a.company || "—"} · {a.location || "—"}</p>
              <div className="d-flex flex-wrap gap-1 justify-content-center mb-3">
                {a.skills?.slice(0, 3).map((s, i) => (
                  <span key={i} style={{ background: "#f1f5f9", color: "var(--text)", fontSize: "0.72rem", padding: "0.2rem 0.6rem", borderRadius: 6, fontWeight: 500 }}>{s}</span>
                ))}
                {a.skills?.length > 3 && <span style={{ background: "#f1f5f9", color: "var(--text-muted)", fontSize: "0.72rem", padding: "0.2rem 0.6rem", borderRadius: 6 }}>+{a.skills.length - 3}</span>}
              </div>
              <Link href={`/alumni/${a.user_id}`} className="btn btn-sm w-100 btn-pill" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }}>View Profile</Link>
            </div>
          </div>
        ))}
        {alumni.length === 0 && (
          <div className="col-12">
            <div className="empty-state"><h5>No alumni found</h5><p>Try adjusting your search filters</p></div>
          </div>
        )}
      </div>
    </Layout>
  );
}
