import { JOBS, EVENTS, ALUMNI_PROFILES, DEMO_USERS, MESSAGES } from "./mockData";

// In-memory store that persists during session
let jobs = [...JOBS];
let events = [...EVENTS];
let alumniProfiles = [...ALUMNI_PROFILES];
let users = [...DEMO_USERS];
let messages = [...MESSAGES];
let nextId = 100;

export const store = {
  // Auth
  login(email: string, password: string) {
    return users.find(u => u.email === email && u.password === password) || null;
  },

  // Alumni
  getAlumni(filters?: { search?: string; company?: string; location?: string }) {
    let list = alumniProfiles.filter(a => {
      const u = users.find(u => u.id === a.userId);
      return u?.status === "approved";
    });
    if (filters?.search) {
      const s = filters.search.toLowerCase();
      list = list.filter(a => `${a.firstName} ${a.lastName}`.toLowerCase().includes(s) || a.company?.toLowerCase().includes(s));
    }
    if (filters?.company) list = list.filter(a => a.company?.toLowerCase().includes(filters.company!.toLowerCase()));
    if (filters?.location) list = list.filter(a => a.location?.toLowerCase().includes(filters.location!.toLowerCase()));
    return list;
  },
  getAlumniById(userId: number) { return alumniProfiles.find(a => a.userId === userId) || null; },
  updateAlumniProfile(userId: number, data: any) {
    const idx = alumniProfiles.findIndex(a => a.userId === userId);
    if (idx >= 0) alumniProfiles[idx] = { ...alumniProfiles[idx], ...data };
    return alumniProfiles[idx];
  },

  // Jobs
  getJobs(filters?: { search?: string; type?: string }) {
    let list = jobs.filter(j => j.isActive);
    if (filters?.search) { const s = filters.search.toLowerCase(); list = list.filter(j => j.title.toLowerCase().includes(s) || j.company.toLowerCase().includes(s)); }
    if (filters?.type) list = list.filter(j => j.type === filters.type);
    return list;
  },
  addJob(job: any) {
    const newJob = { ...job, id: ++nextId, isActive: true, createdAt: new Date().toISOString() };
    jobs.unshift(newJob);
    return newJob;
  },
  deleteJob(id: number) { jobs = jobs.filter(j => j.id !== id); },

  // Events
  getEvents() { return [...events].sort((a, b) => new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()); },
  addEvent(event: any) {
    const newEvent = { ...event, id: ++nextId, createdBy: 1 };
    events.push(newEvent);
    return newEvent;
  },
  updateEvent(id: number, data: any) {
    const idx = events.findIndex(e => e.id === id);
    if (idx >= 0) events[idx] = { ...events[idx], ...data };
    return events[idx];
  },
  deleteEvent(id: number) { events = events.filter(e => e.id !== id); },

  // Users (admin)
  getUsers() { return users.filter(u => u.role !== "admin"); },
  getAllUsers() { return [...users]; },
  approveUser(id: number) {
    const idx = users.findIndex(u => u.id === id);
    if (idx >= 0) { users[idx] = { ...users[idx], status: "approved" }; }
    const ap = alumniProfiles.findIndex(a => a.userId === id);
    if (ap >= 0) alumniProfiles[ap] = { ...alumniProfiles[ap], status: "approved" };
  },
  rejectUser(id: number) {
    const idx = users.findIndex(u => u.id === id);
    if (idx >= 0) users[idx] = { ...users[idx], status: "rejected" as const };
  },
  deleteUser(id: number) {
    users = users.filter(u => u.id !== id);
    alumniProfiles = alumniProfiles.filter(a => a.userId !== id);
  },
  addAlumni(data: any) {
    const newUser = { id: ++nextId, email: data.email, password: "alumni123", firstName: data.firstName, lastName: data.lastName, role: "alumni" as const, status: "pending" as const, createdAt: new Date().toISOString() };
    users.push(newUser);
    alumniProfiles.push({ id: nextId, userId: newUser.id, firstName: data.firstName, lastName: data.lastName, email: data.email, company: data.company || "", role: data.role || "", location: data.location || "", bio: data.bio || "", experience: data.experience || 0, graduationYear: data.graduationYear || 0, department: data.department || "", skills: data.skills || [], linkedinUrl: "", status: "pending" });
    return newUser;
  },

  // Messages
  getConversations(userId: number) {
    const convMap = new Map<number, any>();
    [...messages].reverse().forEach(m => {
      const otherId = m.senderId === userId ? m.receiverId : m.senderId;
      if (m.senderId !== userId && m.receiverId !== userId) return;
      if (!convMap.has(otherId)) {
        const other = users.find(u => u.id === otherId);
        convMap.set(otherId, { userId: otherId, name: other ? `${other.firstName} ${other.lastName}` : "Unknown", lastMessage: m.content, lastMessageAt: m.createdAt, unreadCount: 0 });
      }
      if (!m.isRead && m.receiverId === userId) convMap.get(otherId)!.unreadCount++;
    });
    return Array.from(convMap.values());
  },
  getThread(userId: number, otherId: number) {
    return messages.filter(m => (m.senderId === userId && m.receiverId === otherId) || (m.senderId === otherId && m.receiverId === userId));
  },
  sendMessage(senderId: number, receiverId: number, content: string) {
    const msg = { id: ++nextId, senderId, receiverId, content, isRead: false, createdAt: new Date().toISOString(), senderName: "" };
    messages.push(msg);
    return msg;
  },

  // Stats
  getStats() {
    return {
      totalStudents: users.filter(u => u.role === "student").length,
      totalAlumni: users.filter(u => u.role === "alumni").length,
      pendingAlumni: users.filter(u => u.role === "alumni" && u.status === "pending").length,
      totalJobs: jobs.filter(j => j.isActive).length,
      totalEvents: events.length,
      recentRegistrations: [...users].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5),
    };
  },
};
