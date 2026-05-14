from django.contrib import admin

from apps.employees.models import Employee


@admin.register(Employee)
class EmployeeAdmin(admin.ModelAdmin):
    list_display = ("id", "username", "full_name", "department", "position", "status", "created_at")
    search_fields = ("username", "full_name", "email", "phone", "position")
    list_filter = ("status", "department")

