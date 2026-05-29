import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import { api } from "../lib/api";
import { useAuth } from "../hooks/useAuth";
import { format } from "date-fns";
import toast from "react-hot-toast";

export default function Messages() {
  const { user } = useAuth();
  const [convos, setConvos] = useState([]);
  const [thread, setThread] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [msg, setMsg] = useState("");
  const [showNewChat, setShowNewChat] = useState(false);
  const [newReceiverId, setNewReceiverId] = useState("");
  const [newMsg, setNewMsg] = useState("");
  const [allUsers, setAllUsers] = useState([]);

  const loadConvos = () => api.get("/messages/").then(setConvos).catch(() => {});

  useEffect(() => { loadConvos(); }, []);

  useEffect(() => {
    if (activeId) api.get(`/messages/${activeId}`).then(setThread).catch(() => {});
  }, [activeId]);

  useEffect(() => {
    api.get("/users/").then(r => {
      const list = Array.isArray(r) ? r : [];
      setAllUsers(list.filter(u => u.id !== user?.id));
    }).catch(() => {});
  }, [user]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!activeId || !msg.trim()) return;
    try {
      await api.post("/messages/", { receiverId: activeId, content: msg });
      setMsg("");
      api.get(`/messages/${activeId}`).then(setThread);
      loadConvos();
    } catch (err) { toast.error(err.message); }
  };

  const handleNewChat = async (e) => {
    e.preventDefault();
    if (!newReceiverId || !newMsg.trim()) return;
    try {
      await api.post("/messages/", { receiverId: parseInt(newReceiverId), content: newMsg });
      setActiveId(parseInt(newReceiverId));
      setNewMsg(""); setNewReceiverId(""); setShowNewChat(false);
      loadConvos();
      toast.success("Message sent!");
    } catch (err) { toast.error(err.message); }
  };

  const activeConvo = convos.find(c => c.userId === activeId);

  return (
    <Layout allowedRoles={["student", "alumni", "admin"]}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div className="page-header mb-0">
          <h2>Messages</h2>
          <p>Direct conversations with alumni and students</p>
        </div>
        <button className="btn btn-primary btn-pill px-4" onClick={() => setShowNewChat(true)}>New Message</button>
      </div>

      <div className="card overflow-hidden" style={{ height: "calc(100vh - 240px)", display: "flex", flexDirection: "row" }}>
        <div style={{ width: 280, minWidth: 280, borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", background: "#fafafa" }}>
          <div style={{ padding: "0.875rem 1rem", borderBottom: "1px solid var(--border)", background: "white" }}>
            <h6 className="fw-bold mb-0">Inbox</h6>
          </div>
          <div style={{ overflowY: "auto", flex: 1 }}>
            {convos.map(c => (
              <div key={c.userId} onClick={() => setActiveId(c.userId)}
                style={{ padding: "0.875rem 1rem", borderBottom: "1px solid var(--border)", cursor: "pointer", background: activeId === c.userId ? "#eff6ff" : "white", borderLeft: activeId === c.userId ? "3px solid var(--primary)" : "3px solid transparent" }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <div style={{ width: 30, height: 30, borderRadius: 8, background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.72rem", fontWeight: 700, flexShrink: 0 }}>
                    {c.name?.[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="d-flex justify-content-between">
                      <span style={{ fontWeight: 600, fontSize: "0.85rem" }}>{c.name}</span>
                      <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{format(new Date(c.lastMessageAt), "MMM d")}</span>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "85%" }}>{c.lastMessage}</span>
                      {c.unreadCount > 0 && <span style={{ background: "#ef4444", color: "white", borderRadius: 100, fontSize: "0.62rem", fontWeight: 700, padding: "0.1rem 0.4rem" }}>{c.unreadCount}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {!convos.length && (
              <div style={{ padding: "2rem 1rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.82rem" }}>
                No conversations yet.<br />
                <button className="btn btn-sm btn-pill mt-2" style={{ background: "#eff6ff", color: "#2563eb", border: "none", fontWeight: 600 }} onClick={() => setShowNewChat(true)}>Start a conversation</button>
              </div>
            )}
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {activeId ? (
            <>
              <div style={{ padding: "0.875rem 1.25rem", borderBottom: "1px solid var(--border)", background: "white", display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <div style={{ width: 34, height: 34, borderRadius: 8, background: "var(--primary)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "0.8rem" }}>
                  {activeConvo?.name?.[0]}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{activeConvo?.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>Active conversation</div>
                </div>
              </div>
              <div style={{ flex: 1, overflowY: "auto", padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem", background: "#f8fafc" }}>
                {thread.map(m => {
                  const isMe = m.sender_id === user?.id;
                  return (
                    <div key={m.id} style={{ display: "flex", justifyContent: isMe ? "flex-end" : "flex-start" }}>
                      <div className={`msg-bubble ${isMe ? "sent" : "received"}`}>
                        <p style={{ margin: 0 }}>{m.content}</p>
                        <small style={{ opacity: 0.6, fontSize: "0.7rem", display: "block", marginTop: "0.25rem", textAlign: isMe ? "right" : "left" }}>
                          {format(new Date(m.created_at), "h:mm a")}
                        </small>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div style={{ padding: "0.875rem 1.25rem", borderTop: "1px solid var(--border)", background: "white" }}>
                <form onSubmit={handleSend} style={{ display: "flex", gap: "0.75rem" }}>
                  <input className="form-control" style={{ borderRadius: 100, background: "#f8fafc" }} placeholder="Type a message..." value={msg} onChange={e => setMsg(e.target.value)} />
                  <button type="submit" className="btn btn-primary btn-pill px-4" disabled={!msg.trim()}>Send</button>
                </form>
              </div>
            </>
          ) : (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "var(--text-muted)", background: "#f8fafc" }}>
              <h6>Select a conversation</h6>
              <p style={{ fontSize: "0.82rem", marginBottom: "1rem" }}>Choose a thread from the left or start a new one</p>
              <button className="btn btn-primary btn-pill px-4" onClick={() => setShowNewChat(true)}>New Message</button>
            </div>
          )}
        </div>
      </div>

      {showNewChat && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.5)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 }}>
          <div className="card p-4" style={{ width: "100%", maxWidth: 460 }}>
            <h5 className="fw-bold mb-4">New Message</h5>
            <form onSubmit={handleNewChat}>
              <div className="mb-3">
                <label className="form-label">Send To</label>
                <select className="form-select" value={newReceiverId} onChange={e => setNewReceiverId(e.target.value)} required>
                  <option value="">Select a person...</option>
                  {allUsers.map(u => (
                    <option key={u.id} value={u.id}>{u.first_name} {u.last_name} ({u.role})</option>
                  ))}
                </select>
              </div>
              <div className="mb-4">
                <label className="form-label">Message</label>
                <textarea className="form-control" rows={4} placeholder="Write your message..." value={newMsg} onChange={e => setNewMsg(e.target.value)} required />
              </div>
              <div className="d-flex gap-2 justify-content-end">
                <button type="button" className="btn btn-light" onClick={() => setShowNewChat(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary px-4">Send Message</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
