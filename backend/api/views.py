from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.db.models import Q
from django.utils import timezone
import json

from .models import User, AlumniProfile, StudentProfile, Job, Message, Event, Notification
from .serializers import (UserSerializer, AlumniProfileSerializer, StudentProfileSerializer,
                           JobSerializer, MessageSerializer, EventSerializer, NotificationSerializer)
from .permissions import IsAdmin, IsAlumniOrAdmin


def get_tokens(user):
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role
    refresh["email"] = user.email
    return str(refresh.access_token)


# ── Auth ──────────────────────────────────────────────────────────────────────

class RegisterView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        data = request.data
        email = data.get("email")
        password = data.get("password")
        first_name = data.get("firstName")
        last_name = data.get("lastName")
        role = data.get("role")

        if not all([email, password, first_name, last_name, role]):
            return Response({"error": "All fields are required"}, status=400)
        if role not in ("student", "alumni"):
            return Response({"error": "Role must be student or alumni"}, status=400)
        if len(password) < 6:
            return Response({"error": "Password must be at least 6 characters"}, status=400)
        if User.objects.filter(email=email).exists():
            return Response({"error": "Email already exists"}, status=409)

        user_status = "pending" if role == "alumni" else "approved"
        user = User.objects.create_user(email=email, password=password, first_name=first_name,
                                        last_name=last_name, role=role, status=user_status)
        if role == "alumni":
            AlumniProfile.objects.create(user=user)
        else:
            StudentProfile.objects.create(user=user)

        token = get_tokens(user)
        return Response({"token": token, "user": UserSerializer(user).data}, status=201)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        if not email or not password:
            return Response({"error": "Email and password required"}, status=400)
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "Invalid credentials"}, status=401)
        if not user.check_password(password):
            return Response({"error": "Invalid credentials"}, status=401)
        token = get_tokens(user)
        return Response({"token": token, "user": UserSerializer(user).data})


class MeView(APIView):
    def get(self, request):
        return Response(UserSerializer(request.user).data)


# ── Alumni ────────────────────────────────────────────────────────────────────

class AlumniListView(APIView):
    def get(self, request):
        search = request.query_params.get("search", "")
        company = request.query_params.get("company", "")
        location = request.query_params.get("location", "")
        page = max(1, int(request.query_params.get("page", 1)))
        limit = min(50, int(request.query_params.get("limit", 12)))
        offset = (page - 1) * limit

        qs = AlumniProfile.objects.select_related("user").filter(user__role="alumni", user__status="approved")
        if search:
            qs = qs.filter(Q(user__first_name__icontains=search) | Q(user__last_name__icontains=search) | Q(company__icontains=search))
        if company:
            qs = qs.filter(company__icontains=company)
        if location:
            qs = qs.filter(location__icontains=location)

        total = qs.count()
        rows = qs.order_by("user__first_name")[offset:offset + limit]
        return Response({"alumni": AlumniProfileSerializer(rows, many=True).data, "total": total, "page": page, "limit": limit})


class AlumniProfileView(APIView):
    def get(self, request):
        try:
            profile = AlumniProfile.objects.select_related("user").get(user=request.user)
            return Response(AlumniProfileSerializer(profile).data)
        except AlumniProfile.DoesNotExist:
            return Response({"error": "Profile not found"}, status=404)

    def put(self, request):
        profile, _ = AlumniProfile.objects.get_or_create(user=request.user)
        data = request.data
        for field in ["company", "role", "location", "bio", "experience", "linkedin_url", "graduation_year", "department"]:
            camel = "linkedinUrl" if field == "linkedin_url" else "graduationYear" if field == "graduation_year" else field
            if camel in data:
                setattr(profile, field, data[camel])
        if "skills" in data:
            profile.skills = json.dumps(data["skills"])
        profile.save()
        return Response(AlumniProfileSerializer(profile).data)


class AlumniDetailView(APIView):
    def get(self, request, user_id):
        try:
            profile = AlumniProfile.objects.select_related("user").get(user_id=user_id)
            return Response(AlumniProfileSerializer(profile).data)
        except AlumniProfile.DoesNotExist:
            return Response({"error": "Alumni not found"}, status=404)


# ── Students ──────────────────────────────────────────────────────────────────

class StudentProfileView(APIView):
    def get(self, request):
        try:
            profile = StudentProfile.objects.select_related("user").get(user=request.user)
            return Response(StudentProfileSerializer(profile).data)
        except StudentProfile.DoesNotExist:
            return Response({"error": "Profile not found"}, status=404)

    def put(self, request):
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        data = request.data
        for field in ["course", "department", "year", "bio"]:
            if field in data:
                setattr(profile, field, data[field])
        if "interests" in data:
            profile.interests = json.dumps(data["interests"])
        profile.save()
        return Response(StudentProfileSerializer(profile).data)


# ── Jobs ──────────────────────────────────────────────────────────────────────

class JobListView(APIView):
    def get(self, request):
        search = request.query_params.get("search", "")
        job_type = request.query_params.get("type", "")
        page = max(1, int(request.query_params.get("page", 1)))
        limit = min(50, int(request.query_params.get("limit", 10)))
        offset = (page - 1) * limit

        qs = Job.objects.select_related("posted_by").filter(is_active=True)
        if job_type in ("job", "internship"):
            qs = qs.filter(type=job_type)
        if search:
            qs = qs.filter(Q(title__icontains=search) | Q(company__icontains=search))

        total = qs.count()
        rows = qs.order_by("-created_at")[offset:offset + limit]
        return Response({"jobs": JobSerializer(rows, many=True).data, "total": total, "page": page, "limit": limit})

    def post(self, request):
        if request.user.role not in ("alumni", "admin"):
            return Response({"error": "Forbidden"}, status=403)
        data = request.data
        if not all([data.get("title"), data.get("company"), data.get("description"), data.get("type")]):
            return Response({"error": "title, company, description, type required"}, status=400)
        job = Job.objects.create(
            title=data["title"], company=data["company"], location=data.get("location"),
            type=data["type"], description=data["description"], requirements=data.get("requirements"),
            salary=data.get("salary"), apply_url=data.get("applyUrl"), posted_by=request.user
        )
        return Response(JobSerializer(job).data, status=201)


class JobDetailView(APIView):
    def delete(self, request, pk):
        try:
            job = Job.objects.get(pk=pk)
        except Job.DoesNotExist:
            return Response({"error": "Job not found"}, status=404)
        if job.posted_by != request.user and request.user.role != "admin":
            return Response({"error": "Forbidden"}, status=403)
        job.delete()
        return Response({"success": True})


# ── Messages ──────────────────────────────────────────────────────────────────

class ConversationListView(APIView):
    def get(self, request):
        user = request.user
        msgs = Message.objects.select_related("sender", "receiver").filter(
            Q(sender=user) | Q(receiver=user)
        ).order_by("-created_at")

        conv_map = {}
        for msg in msgs:
            other = msg.receiver if msg.sender == user else msg.sender
            if other.id not in conv_map:
                conv_map[other.id] = {
                    "userId": other.id,
                    "name": f"{other.first_name} {other.last_name}",
                    "lastMessage": msg.content,
                    "lastMessageAt": msg.created_at,
                    "unreadCount": 0,
                }
            if not msg.is_read and msg.receiver == user:
                conv_map[other.id]["unreadCount"] += 1

        return Response(list(conv_map.values()))

    def post(self, request):
        receiver_id = request.data.get("receiverId")
        content = request.data.get("content")
        if not receiver_id or not content:
            return Response({"error": "receiverId and content required"}, status=400)
        try:
            receiver = User.objects.get(pk=receiver_id)
        except User.DoesNotExist:
            return Response({"error": "Receiver not found"}, status=404)
        msg = Message.objects.create(sender=request.user, receiver=receiver, content=content)
        return Response(MessageSerializer(msg).data, status=201)


class MessageThreadView(APIView):
    def get(self, request, user_id):
        user = request.user
        Message.objects.filter(sender_id=user_id, receiver=user).update(is_read=True)
        msgs = Message.objects.select_related("sender").filter(
            Q(sender=user, receiver_id=user_id) | Q(sender_id=user_id, receiver=user)
        ).order_by("created_at")
        data = []
        for m in msgs:
            d = MessageSerializer(m).data
            d["senderName"] = f"{m.sender.first_name} {m.sender.last_name}"
            data.append(d)
        return Response(data)


# ── Events ────────────────────────────────────────────────────────────────────

class EventListView(APIView):
    def get(self, request):
        qs = Event.objects.all()
        if request.query_params.get("upcoming") == "true":
            qs = qs.filter(event_date__gte=timezone.now())
        return Response(EventSerializer(qs.order_by("event_date"), many=True).data)

    def post(self, request):
        if request.user.role != "admin":
            return Response({"error": "Forbidden"}, status=403)
        data = request.data
        if not data.get("title") or not data.get("eventDate"):
            return Response({"error": "title and eventDate required"}, status=400)
        event = Event.objects.create(
            title=data["title"], description=data.get("description"),
            location=data.get("location"), event_date=data["eventDate"],
            event_type=data.get("eventType"), max_attendees=data.get("maxAttendees"),
            created_by=request.user
        )
        return Response(EventSerializer(event).data, status=201)


class EventDetailView(APIView):
    def put(self, request, pk):
        if request.user.role != "admin":
            return Response({"error": "Forbidden"}, status=403)
        try:
            event = Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=404)
        data = request.data
        for field, key in [("title", "title"), ("description", "description"), ("location", "location"),
                            ("event_type", "eventType"), ("max_attendees", "maxAttendees")]:
            if key in data:
                setattr(event, field, data[key])
        if "eventDate" in data:
            event.event_date = data["eventDate"]
        event.save()
        return Response(EventSerializer(event).data)

    def delete(self, request, pk):
        if request.user.role != "admin":
            return Response({"error": "Forbidden"}, status=403)
        try:
            event = Event.objects.get(pk=pk)
        except Event.DoesNotExist:
            return Response({"error": "Event not found"}, status=404)
        event.delete()
        return Response({"success": True})


# ── Notifications ─────────────────────────────────────────────────────────────

class NotificationListView(APIView):
    def get(self, request):
        notifs = Notification.objects.filter(user=request.user).order_by("-created_at")[:50]
        return Response(NotificationSerializer(notifs, many=True).data)


class NotificationReadView(APIView):
    def put(self, request, pk):
        try:
            notif = Notification.objects.get(pk=pk, user=request.user)
        except Notification.DoesNotExist:
            return Response({"error": "Not found"}, status=404)
        notif.is_read = True
        notif.save()
        return Response({"success": True})


# ── Admin ─────────────────────────────────────────────────────────────────────

class AdminStatsView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        from django.db.models import Count
        recent = User.objects.order_by("-created_at")[:5]
        return Response({
            "totalStudents": User.objects.filter(role="student").count(),
            "totalAlumni": User.objects.filter(role="alumni").count(),
            "pendingAlumni": User.objects.filter(role="alumni", status="pending").count(),
            "totalJobs": Job.objects.filter(is_active=True).count(),
            "totalEvents": Event.objects.count(),
            "totalMessages": Message.objects.count(),
            "recentRegistrations": UserSerializer(recent, many=True).data,
        })


class AdminUsersView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def get(self, request):
        qs = User.objects.all().order_by("-created_at")
        role = request.query_params.get("role")
        status = request.query_params.get("status")
        if role:
            qs = qs.filter(role=role)
        if status:
            qs = qs.filter(status=status)
        return Response(UserSerializer(qs, many=True).data)


class AdminUserApproveView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
        user.status = "approved"
        user.save()
        Notification.objects.create(user=user, title="Account Approved",
                                    message="Your alumni account has been approved.", type="success")
        return Response({"success": True})


class AdminUserRejectView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def put(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
        user.status = "rejected"
        user.save()
        Notification.objects.create(user=user, title="Account Not Approved",
                                    message="Your alumni registration was not approved.", type="error")
        return Response({"success": True})


class AdminUserDeleteView(APIView):
    permission_classes = [IsAuthenticated, IsAdmin]

    def delete(self, request, pk):
        if request.user.pk == pk:
            return Response({"error": "Cannot delete your own account"}, status=400)
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)
        user.delete()
        return Response({"success": True})


class HealthView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({"status": "ok"})


class UsersListView(APIView):
    """Returns all non-admin users for messaging purposes."""
    def get(self, request):
        qs = User.objects.exclude(role="admin").exclude(id=request.user.id).order_by("first_name")
        return Response(UserSerializer(qs, many=True).data)
