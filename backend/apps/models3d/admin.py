from django.contrib import admin

from apps.models3d.models import Model3D, Model3DVersion


@admin.register(Model3D)
class Model3DAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "status", "department", "owner_user", "updated_at")
    search_fields = ("name",)
    list_filter = ("status", "department")


@admin.register(Model3DVersion)
class Model3DVersionAdmin(admin.ModelAdmin):
    list_display = ("id", "model3d", "version", "file_name", "size", "created_by", "created_at")
    search_fields = ("file_name", "checksum")
    list_filter = ("created_at",)

