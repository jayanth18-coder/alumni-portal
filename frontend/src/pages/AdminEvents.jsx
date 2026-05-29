import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { format } from "date-fns";
import toast from "react-hot-toast";

const empty = { title: "", description: "", location: "", eventDate: "", eventType: "", maxAttendees: "" };

export default function AdminEvents() {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(empty);

  const load = () => api.get("/events/").then(setEvents).catch(() => {});
  useEffect(() => { load(); }, []);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const openAdd = () => { setEditing(null); setForm(empty); setShowForm(true); };
  const openEdit = (ev) => {
    setEditing(ev);
    setForm({ title: ev.title, description: ev.description || "", location: ev.location || "", eventDate: ev.event_date?.slice(0, 16) || "", eventType: ev.event_type || "", maxAttendees: ev.max_attendees?.toString() || "" });
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = { ...form, maxAttendees: form.maxAttendees ? parseInt(form.maxAttendees) : null };
    try {
      if (editing) { await api.put(`/events/${editing.id}`, data); toast.success("Event updated"); }
      else { await api.post("/events/", data); toast.success("Event created"); }
      load(); setShowForm(false);
    } catch (err) { toast.error(err.message); }
  };

  const del = async (id) => {
    if (!confirm("Delete this event?")) return;
    await api.delete(`/events/${id}`);
    toast.success("Event deleted"); load();
  };

  return (
    <Layout allowedRoles={["admin"]}>
      <div className="d-flex justify-content-between align-items-end mb-4">
        <div className="page-header mb-0">
          <h2>Manage Events</h2>
          <p>Create and manage alumni events</p>
        </div>
        <button className="btn btn-primary btn-pill px-4" onClick={openAdd}>New Event</button>
      </div>

      {showForm && (
        <div className="card mb-4">
          <div className="card-header px-4 py-3">
            <h5 className="mb-0 fw-bold">{editing ? "Edit Event" : "Create New Event"}</h5>
          </div>
          <div className="card-body p-4">
            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6"><label className="form-label">Title *</label><input className="form-control" value={form.title} onChange={e => set("title", e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Event Type</label><input className="form-control" value={form.eventType} onChange={e => set("eventType", e.target.value)} placeholder="e.g. Networking, Webinar" /></div>
                <div className="col-md-6"><label className="form-label">Date & Time *</label><input className="form-control" type="datetime-local" value={form.eventDate} onChange={e => set("eventDate", e.target.value)} required /></div>
                <div className="col-md-6"><label className="form-label">Location</label><input className="form-control" value={form.location} onChange={e => set("location", e.target.value)} /></div>
                <div className="col-md-6"><label className="form-label">Max Attendees</label><input className="form-control" type="number" value={form.maxAttendees} onChange={e => set("maxAttendees", e.target.value)} /></div>
                <div className="col-12"><label className="form-label">Description</label><textarea className="form-control" rows={3} value={form.description} onChange={e => set("description", e.target.value)} /></div>
              </div>
              <div className="d-flex gap-2 justify-content-end mt-3">
                <button type="button" className="btn btn-light" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary px-4">{editing ? "Save Changes" : "Create Event"}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-body p-0">
          <table className="table table-hover mb-0">
            <thead>
              <tr>
                <th className="ps-4">Title</th>
                <th>Date</th>
                <th>Location</th>
                <th>Type</th>
                <th>Capacity</th>
                <th className="text-end pe-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map(ev => (
                <tr key={ev.id}>
                  <td className="ps-4 fw-medium">{ev.title}</td>
                  <td style={{ color: "var(--text-muted)" }}>{format(new Date(ev.event_date), "MMM d, yyyy")}</td>
                  <td style={{ color: "var(--text-muted)" }}>{ev.location || "—"}</td>
                  <td>{ev.event_type && <span className="badge" style={{ background: "#ede9fe", color: "#5b21b6" }}>{ev.event_type}</span>}</td>
                  <td style={{ color: "var(--text-muted)" }}>{ev.max_attendees || "Unlimited"}</td>
                  <td className="text-end pe-4">
                    <div className="d-flex justify-content-end gap-2">
                      <button className="btn btn-sm" style={{ background: "#eff6ff", color: "#1d4ed8", border: "none" }} onClick={() => openEdit(ev)}>Edit</button>
                      <button className="btn btn-sm" style={{ background: "#fee2e2", color: "#991b1b", border: "none" }} onClick={() => del(ev.id)}>Delete</button>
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
