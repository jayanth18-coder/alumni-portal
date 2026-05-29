from django.urls import path
from . import views

urlpatterns = [
    path("", views.HealthView.as_view()),  # ✅ ADD THIS

    path("healthz", views.HealthView.as_view()),
    path("users/", views.UsersListView.as_view()),

    # auth
    path("auth/register", views.RegisterView.as_view()),
    path("auth/login", views.LoginView.as_view()),
    path("auth/me", views.MeView.as_view()),

    # alumni
    path("alumni/", views.AlumniListView.as_view()),
    path("alumni/profile", views.AlumniProfileView.as_view()),
    path("alumni/<int:user_id>", views.AlumniDetailView.as_view()),

    # students
    path("students/profile", views.StudentProfileView.as_view()),

    # jobs
    path("jobs/", views.JobListView.as_view()),
    path("jobs/<int:pk>", views.JobDetailView.as_view()),

    # messages
    path("messages/", views.ConversationListView.as_view()),
    path("messages/<int:user_id>", views.MessageThreadView.as_view()),

    # events
    path("events/", views.EventListView.as_view()),
    path("events/<int:pk>", views.EventDetailView.as_view()),

    # notifications
    path("notifications/", views.NotificationListView.as_view()),
    path("notifications/<int:pk>/read", views.NotificationReadView.as_view()),

    # admin
    path("admin/stats", views.AdminStatsView.as_view()),
    path("admin/users", views.AdminUsersView.as_view()),
    path("admin/users/<int:pk>/approve", views.AdminUserApproveView.as_view()),
    path("admin/users/<int:pk>/reject", views.AdminUserRejectView.as_view()),
    path("admin/users/<int:pk>", views.AdminUserDeleteView.as_view()),
]
