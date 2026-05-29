export const DEMO_USERS = [
  { id: 1, email: "admin@alumni.com", password: "admin123", firstName: "Admin", lastName: "User", role: "admin" as const, status: "approved" as const, createdAt: "2024-01-01" },
  { id: 2, email: "sarah@alumni.com", password: "alumni123", firstName: "Sarah", lastName: "Johnson", role: "alumni" as const, status: "approved" as const, createdAt: "2024-02-10" },
  { id: 3, email: "michael@alumni.com", password: "alumni123", firstName: "Michael", lastName: "Chen", role: "alumni" as const, status: "approved" as const, createdAt: "2024-02-15" },
  { id: 4, email: "priya@alumni.com", password: "alumni123", firstName: "Priya", lastName: "Patel", role: "alumni" as const, status: "pending" as const, createdAt: "2024-03-01" },
  { id: 5, email: "alex@student.com", password: "student123", firstName: "Alex", lastName: "Martinez", role: "student" as const, status: "approved" as const, createdAt: "2024-03-10" },
  { id: 6, email: "emily@student.com", password: "student123", firstName: "Emily", lastName: "Davis", role: "student" as const, status: "approved" as const, createdAt: "2024-03-12" },
];

export const ALUMNI_PROFILES = [
  { id: 1, userId: 2, firstName: "Sarah", lastName: "Johnson", email: "sarah@alumni.com", company: "Google", role: "Senior Software Engineer", location: "San Francisco, CA", bio: "Passionate about building scalable systems and mentoring junior developers. 7 years in the industry.", experience: 7, graduationYear: 2017, department: "Computer Science", skills: ["JavaScript", "Python", "Kubernetes", "React"], linkedinUrl: "", status: "approved" },
  { id: 2, userId: 3, firstName: "Michael", lastName: "Chen", email: "michael@alumni.com", company: "Microsoft", role: "Product Manager", location: "Seattle, WA", bio: "Product leader focused on developer tools and cloud services.", experience: 5, graduationYear: 2019, department: "Information Technology", skills: ["Product Strategy", "Agile", "SQL", "Azure"], linkedinUrl: "", status: "approved" },
  { id: 3, userId: 4, firstName: "Priya", lastName: "Patel", email: "priya@alumni.com", company: "Amazon", role: "Data Scientist", location: "New York, NY", bio: "Machine learning engineer specializing in NLP and recommendation systems.", experience: 4, graduationYear: 2020, department: "Data Science", skills: ["Python", "TensorFlow", "SQL", "AWS"], linkedinUrl: "", status: "pending" },
];

export const STUDENT_PROFILES = [
  { id: 1, userId: 5, firstName: "Alex", lastName: "Martinez", email: "alex@student.com", course: "B.Tech Computer Science", department: "Computer Science", year: 3, bio: "Interested in web development and AI.", interests: ["Web Development", "Machine Learning", "Open Source"] },
  { id: 2, userId: 6, firstName: "Emily", lastName: "Davis", email: "emily@student.com", course: "B.Tech IT", department: "Information Technology", year: 2, bio: "Looking for internship opportunities in product management.", interests: ["Product Management", "UI/UX Design"] },
];

export const JOBS = [
  { id: 1, title: "Software Engineer Intern", company: "TechStartup Inc", location: "Remote", type: "internship", description: "Join our fast-growing team to build the next generation of developer tools. You will work on real production code from day one.", requirements: "Knowledge of JavaScript/TypeScript, React, and basic backend concepts.", salary: "$25/hour", applyUrl: "https://example.com", postedBy: 2, posterName: "Sarah Johnson", isActive: true, createdAt: "2024-03-01" },
  { id: 2, title: "Junior Data Analyst", company: "Analytics Co", location: "New York, NY", type: "job", description: "We are looking for a junior data analyst to join our growing analytics team.", requirements: "SQL proficiency required. Python or R knowledge a plus.", salary: "$55,000 - $70,000/year", applyUrl: "https://example.com", postedBy: 3, posterName: "Michael Chen", isActive: true, createdAt: "2024-03-05" },
  { id: 3, title: "Product Management Intern", company: "ProductHouse", location: "San Francisco, CA", type: "internship", description: "Work alongside senior PMs to define product roadmaps and conduct user research.", requirements: "Strong communication skills, analytical mindset.", salary: "$30/hour", applyUrl: "https://example.com", postedBy: 2, posterName: "Sarah Johnson", isActive: true, createdAt: "2024-03-10" },
  { id: 4, title: "Full Stack Developer", company: "WebAgency", location: "Austin, TX", type: "job", description: "Build and maintain web applications for our diverse client base.", requirements: "3+ years experience with React and Node.js.", salary: "$90,000 - $110,000/year", applyUrl: "https://example.com", postedBy: 3, posterName: "Michael Chen", isActive: true, createdAt: "2024-03-15" },
];

export const EVENTS = [
  { id: 1, title: "Annual Alumni Meet 2025", description: "Join us for our flagship annual alumni gathering. Network with fellow alumni, attend panel discussions, and celebrate our community.", location: "University Main Auditorium", eventDate: "2025-12-15T10:00:00Z", eventType: "Networking", maxAttendees: 500, createdBy: 1 },
  { id: 2, title: "Career Fair - Spring 2025", description: "Connect with top companies hiring fresh graduates and interns. Bring your resume and be ready to interview.", location: "Campus Convention Center", eventDate: "2025-09-20T09:00:00Z", eventType: "Career Fair", maxAttendees: 300, createdBy: 1 },
  { id: 3, title: "Tech Talk: AI in the Modern Workplace", description: "Distinguished alumni speakers from top tech companies share insights on how AI is transforming industries.", location: "Online (Zoom)", eventDate: "2025-08-10T18:00:00Z", eventType: "Webinar", maxAttendees: 1000, createdBy: 1 },
];

export const MESSAGES = [
  { id: 1, senderId: 5, receiverId: 2, content: "Hi Sarah, I am interested in learning more about your experience at Google. Could we connect?", isRead: true, createdAt: "2024-03-20T10:00:00Z", senderName: "Alex Martinez" },
  { id: 2, senderId: 2, receiverId: 5, content: "Hi Alex! Of course, I would be happy to chat. What specifically are you curious about?", isRead: true, createdAt: "2024-03-20T11:00:00Z", senderName: "Sarah Johnson" },
  { id: 3, senderId: 5, receiverId: 2, content: "I am curious about the interview process and what skills I should focus on.", isRead: false, createdAt: "2024-03-20T12:00:00Z", senderName: "Alex Martinez" },
  { id: 4, senderId: 6, receiverId: 3, content: "Hi Michael, I saw you work at Microsoft. I am interested in product management roles there.", isRead: true, createdAt: "2024-03-21T09:00:00Z", senderName: "Emily Davis" },
  { id: 5, senderId: 3, receiverId: 6, content: "Hi Emily! Happy to help. What year are you in and what is your background?", isRead: true, createdAt: "2024-03-21T10:00:00Z", senderName: "Michael Chen" },
  { id: 6, senderId: 5, receiverId: 3, content: "Hi Michael, do you have any tips for breaking into product management from a CS background?", isRead: false, createdAt: "2024-03-22T08:00:00Z", senderName: "Alex Martinez" },
  { id: 7, senderId: 2, receiverId: 6, content: "Hi Emily, I noticed you are interested in UI/UX. I have some resources that might help you.", isRead: false, createdAt: "2024-03-22T14:00:00Z", senderName: "Sarah Johnson" },
];
