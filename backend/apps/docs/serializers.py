from rest_framework import serializers

from apps.docs.models import Document, DocumentVersion


class DocumentSerializer(serializers.ModelSerializer):
    versions_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Document
        fields = [
            "id",
            "title",
            "doc_type",
            "department",
            "owner_user",
            "status",
            "versions_count",
            "created_at",
            "updated_at",
        ]


class DocumentVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = DocumentVersion
        fields = [
            "id",
            "document",
            "version",
            "file_name",
            "mime_type",
            "size",
            "checksum",
            "created_by",
            "created_at",
        ]


class DocumentUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    file_name = serializers.CharField(required=False, allow_blank=True)
    mime_type = serializers.CharField(required=False, allow_blank=True)

