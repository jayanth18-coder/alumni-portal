import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { Link, useParams } from "wouter";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function AlumniProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [showMsg, setShowMsg] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get(`/alumni/${id}`).then(setProfile).catch(() => {});
  }, [id]);

  if (!profile) return <Layout><div className="alert alert-info m-4">Loading...</div></Layout>;

  const sendMessage = async (e) => {
    e.preventDefault();
    try {
      await api.post("/messages/", { receiverId: profile.user_id, content: msg });
      toast.success("Message sent!");
      setShowMsg(false); setMsg("");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <Layout allowedRoles={["student", "alumni", "admin"]}>
      <Link href="/alumni" style={{ color: "var(--text-muted)", textDecoration: "none", fontSize: "0.875rem", display: "inline-flex", alignItems: "center", gap: "0.4rem", marginBottom: "1.25rem" }}>
        Back to Directory
      </Link>

      <div className="row g-4">
        <div className="col-md-4">
          <div className="card p-4 text-center">
            <div className="alumni-avatar-lg" style={{ width: 90, height: 90, fontSize: "2rem" }}>{profile.first_name[0]}{profile.last_name[0]}</div>
            <h3 className="fw-bold mb-1">{profile.first_name} {profile.last_name}</h3>
            <p style={{ color: "var(--primary)", fontWeight: 600, fontSize: "0.9rem", marginBottom: "0.25rem" }}>{profile.role}</p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1.25rem" }}>{profile.company}</p>

            {user?.id !== profile.user_id && (
              <button className="btn btn-primary btn-pill w-100 mb-3" onClick={() => setShowMsg(true)}>Send Message</button>
            )}

            <div className="text-start mt-2">
              {[
                { label: "Location", value: profile.location },
                { label: "Department", value: profile.department },
                { label: "Class Of", value: profile.graduation_year },
                { label: "Experience", value: profile.experience ? `${profile.experience} years` : null },
              ].map((item, i) => item.value ? (
                <div key={i} className="mb-3">
                  <div style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--text-muted)", fontWeight: 600, marginBottom: "0.2rem" }}>{item.label}</div>
                  <div style={{ fontSize: "0.875rem" }}>{item.value}</div>
                </div>
              ) : null)}
            </div>
          </div>
        </div>

        <div className="col-md-8">
          <div className="card p-4 mb-4">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">About</h5>
            <p style={{ color: "var(--text-muted)", lineHeight: 1.7 }}>{profile.bio || "No bio written yet."}</p>
          </div>
          <div className="card p-4">
            <h5 className="fw-bold mb-3 pb-2 border-bottom">Skills & Expertise</h5>
            <div className="d-flex flex-wrap gap-2">
              {profile.skills?.length ? profile.skills.map((s, i) => (
                <span key={i} style={{ background: "#f1f5f9", border: "1px solid var(--border)", padding: "0.35rem 0.875rem", borderRadius: 8, fontSize: "0.875rem", fontWeight: 500 }}>{s}</span>
              )) : <span style={{ color: "var(--text-muted)" }}>No skills listed.</span>}
            </div>
          </div>
        </div>
      </div>

      {showMsg && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card p-4" style={{ width: "100%", maxWidth: 480 }}>
            <h5 className="fw-bold mb-3">Message {profile.first_name}</h5>
            <form onSubmit={sendMessage}>
              <textarea className="form-control mb-3" rows={5} placeholder="Introduce yourself..." value={msg} onChange={e => setMsg(e.target.value)} required />
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-light" onClick={() => setShowMsg(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary px-4">Send Message</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
