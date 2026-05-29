from rest_framework import serializers
from .models import User, AlumniProfile, StudentProfile, Job, Message, Event, Notification
import json


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "email", "first_name", "last_name", "role", "status", "created_at"]


class AlumniProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)
    status = serializers.CharField(source="user.status", read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    skills = serializers.SerializerMethodField()

    def get_skills(self, obj):
        return obj.get_skills()

    class Meta:
        model = AlumniProfile
        fields = ["id", "user_id", "first_name", "last_name", "email", "company", "role",
                  "location", "bio", "experience", "linkedin_url", "graduation_year",
                  "department", "skills", "status", "created_at"]


class StudentProfileSerializer(serializers.ModelSerializer):
    first_name = serializers.CharField(source="user.first_name", read_only=True)
    last_name = serializers.CharField(source="user.last_name", read_only=True)
    email = serializers.CharField(source="user.email", read_only=True)
    user_id = serializers.IntegerField(source="user.id", read_only=True)
    interests = serializers.SerializerMethodField()

    def get_interests(self, obj):
        return obj.get_interests()

    class Meta:
        model = StudentProfile
        fields = ["id", "user_id", "first_name", "last_name", "email", "course",
                  "department", "year", "bio", "interests", "created_at"]


class JobSerializer(serializers.ModelSerializer):
    poster_name = serializers.SerializerMethodField()

    def get_poster_name(self, obj):
        return f"{obj.posted_by.first_name} {obj.posted_by.last_name}"

    class Meta:
        model = Job
        fields = ["id", "title", "company", "location", "type", "description",
                  "requirements", "salary", "apply_url", "posted_by_id", "is_active",
                  "created_at", "poster_name"]


class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Message
        fields = ["id", "sender_id", "receiver_id", "content", "is_read", "created_at"]


class EventSerializer(serializers.ModelSerializer):
    class Meta:
        model = Event
        fields = ["id", "title", "description", "location", "event_date", "event_type",
                  "max_attendees", "created_by_id", "created_at", "updated_at"]


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ["id", "user_id", "title", "message", "type", "is_read", "created_at"]
