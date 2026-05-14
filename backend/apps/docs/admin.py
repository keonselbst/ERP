from django.contrib import admin

from apps.docs.models import Document, DocumentVersion


@admin.register(Document)
class DocumentAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "doc_type", "status", "department", "owner_user", "updated_at")
    search_fields = ("title", "doc_type")
    list_filter = ("status", "doc_type", "department")


@admin.register(DocumentVersion)
class DocumentVersionAdmin(admin.ModelAdmin):
    list_display = ("id", "document", "version", "file_name", "size", "created_by", "created_at")
    search_fields = ("file_name", "checksum")
    list_filter = ("created_at",)

