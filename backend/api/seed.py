import os
import django
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "django_backend.settings")
django.setup()

import json
from api.models import User, AlumniProfile, StudentProfile, Job, Event

print("Seeding...")

# Admin
if not User.objects.filter(email="admin@alumniportal.com").exists():
    User.objects.create_user(email="admin@alumniportal.com", password="admin123",
                             first_name="Admin", last_name="User", role="admin", status="approved")
    print("Admin created")

# Alumni
alumni_data = [
    {"firstName": "Sarah", "lastName": "Johnson", "email": "sarah.johnson@alumni.com",
     "company": "Google", "role": "Senior Software Engineer", "location": "San Francisco, CA",
     "bio": "Passionate about building scalable systems.", "experience": 7,
     "graduationYear": 2017, "department": "Computer Science",
     "skills": ["JavaScript", "Python", "React"]},
    {"firstName": "Michael", "lastName": "Chen", "email": "michael.chen@alumni.com",
     "company": "Microsoft", "role": "Product Manager", "location": "Seattle, WA",
     "bio": "Product leader focused on developer tools.", "experience": 5,
     "graduationYear": 2019, "department": "Information Technology",
     "skills": ["Product Strategy", "Agile", "Azure"]},
]

for a in alumni_data:
    if not User.objects.filter(email=a["email"]).exists():
        user = User.objects.create_user(email=a["email"], password="password123",
                                        first_name=a["firstName"], last_name=a["lastName"],
                                        role="alumni", status="approved")
        AlumniProfile.objects.create(user=user, company=a["company"], role=a["role"],
                                     location=a["location"], bio=a["bio"], experience=a["experience"],
                                     graduation_year=a["graduationYear"], department=a["department"],
                                     skills=json.dumps(a["skills"]))
        print(f"Alumni: {user.email}")

# Students
student_data = [
    {"firstName": "Alex", "lastName": "Martinez", "email": "alex.martinez@student.com",
     "course": "B.Tech Computer Science", "department": "Computer Science", "year": 3,
     "bio": "Interested in web development.", "interests": ["Web Development", "Machine Learning"]},
    {"firstName": "Emily", "lastName": "Davis", "email": "emily.davis@student.com",
     "course": "B.Tech IT", "department": "Information Technology", "year": 2,
     "bio": "Looking for internship opportunities.", "interests": ["Product Management", "UI/UX"]},
]

for s in student_data:
    if not User.objects.filter(email=s["email"]).exists():
        user = User.objects.create_user(email=s["email"], password="password123",
                                        first_name=s["firstName"], last_name=s["lastName"],
                                        role="student", status="approved")
        StudentProfile.objects.create(user=user, course=s["course"], department=s["department"],
                                      year=s["year"], bio=s["bio"], interests=json.dumps(s["interests"]))
        print(f"Student: {user.email}")

# Jobs
first_alumni = User.objects.filter(role="alumni").first()
if first_alumni and not Job.objects.exists():
    Job.objects.create(title="Software Engineer Intern", company="TechStartup Inc", location="Remote",
                       type="internship", description="Join our team to build developer tools.",
                       requirements="JavaScript/TypeScript knowledge required.", salary="$25/hour",
                       apply_url="https://example.com/apply", posted_by=first_alumni)
    Job.objects.create(title="Junior Data Analyst", company="Analytics Co", location="New York, NY",
                       type="job", description="Help us derive insights from large datasets.",
                       requirements="SQL proficiency required.", salary="$55,000 - $70,000/year",
                       apply_url="https://example.com/apply2", posted_by=first_alumni)
    print("Jobs seeded")

# Events
admin_user = User.objects.filter(role="admin").first()
if admin_user and not Event.objects.exists():
    Event.objects.create(title="Annual Alumni Meet 2025", description="Join us for our flagship annual alumni gathering.",
                         location="University Main Auditorium", event_date="2025-12-15T10:00:00Z",
                         event_type="Networking", max_attendees=500, created_by=admin_user)
    Event.objects.create(title="Career Fair - Spring 2025", description="Connect with top companies hiring fresh graduates.",
                         location="Campus Convention Center", event_date="2025-09-20T09:00:00Z",
                         event_type="Career Fair", max_attendees=300, created_by=admin_user)
    print("Events seeded")

print("Done!")
