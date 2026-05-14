from __future__ import annotations

from django.db.models import Count, Max
from django.http import HttpResponse
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.audit.utils import audit_event
from apps.docs.models import Document, DocumentVersion, ApprovalStatus
from apps.employees.permissions import PositionCapabilityPermission
from apps.docs.serializers import (
    DocumentSerializer,
    DocumentUploadSerializer,
    DocumentVersionSerializer,
)


class DocumentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_documents"
    method_capabilities = {
        "POST": "can_manage_documents",
        "PUT": "can_manage_documents",
        "PATCH": "can_manage_documents",
        "DELETE": "can_delete_entities",
    }
    action_capabilities = {
        "set_status": "can_set_document_status",
        "upload_version": "can_upload_document_versions",
        "download": "can_download_document_versions",
    }

    queryset = (
        Document.objects.all()
        .select_related("department", "owner_user")
        .annotate(versions_count=Count("versions"))
        .order_by("-id")
    )
    serializer_class = DocumentSerializer
    filterset_fields = ["department", "status", "doc_type"]
    search_fields = ["title", "doc_type"]
    ordering_fields = ["id", "title", "created_at", "updated_at"]

    def perform_create(self, serializer):
        obj = serializer.save(owner_user=self.request.user)
        audit_event(self.request, entity_type="Document", entity_id=str(obj.id), action="create", payload={"title": obj.title})

    def perform_update(self, serializer):
        obj = serializer.save()
        audit_event(self.request, entity_type="Document", entity_id=str(obj.id), action="update", payload={"title": obj.title})

    @action(detail=True, methods=["POST"], permission_classes=[IsAuthenticated, PositionCapabilityPermission])
    def set_status(self, request, pk=None):
        doc = self.get_object()
        new_status = request.data.get("status")
        if new_status not in {s for s, _ in ApprovalStatus.choices}:
            return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
        old = doc.status
        doc.status = new_status
        doc.save(update_fields=["status", "updated_at"])
        audit_event(
            request,
            entity_type="Document",
            entity_id=str(doc.id),
            action="status_change",
            payload={"from": old, "to": new_status},
        )
        return Response(DocumentSerializer(doc).data)

    @action(detail=True, methods=["GET"])
    def versions(self, request, pk=None):
        doc = self.get_object()
        qs = doc.versions.all().order_by("-version")
        return Response(DocumentVersionSerializer(qs, many=True).data)

    @action(detail=True, methods=["POST"], permission_classes=[IsAuthenticated, PositionCapabilityPermission])
    def upload_version(self, request, pk=None):
        doc = self.get_object()
        ser = DocumentUploadSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        f = ser.validated_data["file"]
        data = f.read()

        max_version = doc.versions.aggregate(v=Max("version"))["v"] or 0
        next_version = int(max_version) + 1
        file_name = ser.validated_data.get("file_name") or getattr(f, "name", f"document_{doc.id}_v{next_version}")
        mime_type = ser.validated_data.get("mime_type") or getattr(f, "content_type", "") or ""
        checksum = DocumentVersion.sha256(data)

        v = DocumentVersion.objects.create(
            document=doc,
            version=next_version,
            file_name=file_name,
            mime_type=mime_type,
            size=len(data),
            checksum=checksum,
            created_by=request.user,
            content=data,
        )
        audit_event(
            request,
            entity_type="DocumentVersion",
            entity_id=str(v.id),
            action="upload",
            payload={"document_id": doc.id, "version": next_version, "file_name": file_name, "size": len(data)},
        )
        return Response(DocumentVersionSerializer(v).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["GET"], url_path=r"download/(?P<version>\\d+)")
    def download(self, request, pk=None, version=None):
        doc = self.get_object()
        v = doc.versions.filter(version=int(version)).first()
        if not v:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        audit_event(
            request,
            entity_type="DocumentVersion",
            entity_id=str(v.id),
            action="download",
            payload={"document_id": doc.id, "version": v.version, "file_name": v.file_name},
        )
        resp = HttpResponse(bytes(v.content), content_type=v.mime_type or "application/octet-stream")
        resp["Content-Disposition"] = f'attachment; filename="{v.file_name}"'
        return resp

