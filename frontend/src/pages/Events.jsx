import React, { useEffect, useState } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { format } from "date-fns";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [registered, setRegistered] = useState({});

  useEffect(() => {
    api.get("/events/").then(setEvents).catch(() => {});
  }, []);

  return (
    <Layout allowedRoles={["student", "alumni", "admin"]}>
      <div className="page-header">
        <h2>Events & Networking</h2>
        <p>Upcoming career fairs, webinars, and reunions</p>
      </div>
      <div className="row g-4">
        {events.map((ev) => (
          <div className="col-lg-6" key={ev.id}>
            <div className="card hover-lift overflow-hidden" style={{ display: "flex", flexDirection: "row" }}>
              <div style={{ background: "linear-gradient(135deg, #1e3a5f, #2563eb)", color: "white", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "1.5rem 1.25rem", minWidth: 100, textAlign: "center" }}>
                <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.1em", opacity: 0.75, fontWeight: 600 }}>{format(new Date(ev.event_date), "MMM")}</div>
                <div style={{ fontSize: "2.5rem", fontWeight: 800, lineHeight: 1 }}>{format(new Date(ev.event_date), "dd")}</div>
                <div style={{ fontSize: "0.72rem", opacity: 0.7, marginTop: "0.25rem" }}>{format(new Date(ev.event_date), "h:mm a")}</div>
              </div>
              <div className="p-4 flex-grow-1">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="fw-bold mb-0">{ev.title}</h5>
                  {ev.event_type && (
                    <span style={{ background: "#ede9fe", color: "#5b21b6", fontSize: "0.7rem", fontWeight: 600, padding: "0.2rem 0.6rem", borderRadius: 6, whiteSpace: "nowrap", marginLeft: "0.5rem" }}>
                      {ev.event_type}
                    </span>
                  )}
                </div>
                <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginBottom: "0.75rem" }}>
                  {ev.location || "Online"}
                  {ev.max_attendees && <span className="ms-3">Max {ev.max_attendees}</span>}
                </p>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "1rem" }}>{ev.description}</p>
                {registered[ev.id]
                  ? <span className="btn btn-sm btn-pill" style={{ background: "#d1fae5", color: "#065f46", border: "none", fontWeight: 600, cursor: "default" }}>Registered ✓</span>
                  : <button className="btn btn-sm btn-pill" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }} onClick={() => setRegistered(r => ({ ...r, [ev.id]: true }))}>Register Interest</button>
                }
              </div>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="col-12"><div className="empty-state"><h5>No upcoming events</h5></div></div>
        )}
      </div>
    </Layout>
  );
}
