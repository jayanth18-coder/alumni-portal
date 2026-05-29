from django.contrib import admin
from .models import User, AlumniProfile, StudentProfile, Job, Message, Event, Notification

admin.site.register(User)
admin.site.register(AlumniProfile)
admin.site.register(StudentProfile)
admin.site.register(Job)
admin.site.register(Message)
admin.site.register(Event)
admin.site.register(Notification)
