from __future__ import annotations

from django.db.models import Count, Max
from django.http import HttpResponse
from django.utils import timezone
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.audit.utils import audit_event
from apps.docs.models import ApprovalStatus
from apps.employees.permissions import PositionCapabilityPermission
from apps.models3d.models import Model3D, Model3DFolder, Model3DVersion
from apps.models3d.serializers import (
    Model3DFolderSerializer,
    Model3DSerializer,
    Model3DUploadSerializer,
    Model3DVersionSerializer,
)


class Model3DFolderViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_models3d"
    method_capabilities = {
        "POST": "can_manage_models3d",
        "PUT": "can_manage_models3d",
        "PATCH": "can_manage_models3d",
        "DELETE": "can_delete_entities",
    }

    queryset = Model3DFolder.objects.all().select_related("parent", "department").order_by("name")
    serializer_class = Model3DFolderSerializer
    filterset_fields = ["parent", "department"]
    search_fields = ["name"]


class Model3DViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_models3d"
    method_capabilities = {
        "POST": "can_manage_models3d",
        "PUT": "can_manage_models3d",
        "PATCH": "can_manage_models3d",
        "DELETE": "can_delete_entities",
    }
    action_capabilities = {
        "set_status": "can_set_model3d_status",
        "upload_version": "can_upload_model3d_versions",
        "download": "can_download_model3d_versions",
    }

    queryset = (
        Model3D.objects.all()
        .select_related("department", "folder", "owner_user")
        .annotate(versions_count=Count("versions"))
        .order_by("-id")
    )
    serializer_class = Model3DSerializer
    filterset_fields = ["department", "folder", "status"]
    search_fields = ["name"]
    ordering_fields = ["id", "name", "created_at", "updated_at"]

    def perform_create(self, serializer):
        obj = serializer.save(owner_user=self.request.user)
        audit_event(self.request, entity_type="Model3D", entity_id=str(obj.id), action="create", payload={"name": obj.name})

    def perform_update(self, serializer):
        obj = serializer.save()
        audit_event(self.request, entity_type="Model3D", entity_id=str(obj.id), action="update", payload={"name": obj.name})

    @action(detail=True, methods=["POST"], permission_classes=[IsAuthenticated, PositionCapabilityPermission])
    def set_status(self, request, pk=None):
        model = self.get_object()
        new_status = request.data.get("status")
        if new_status not in {s for s, _ in ApprovalStatus.choices}:
            return Response({"error": "Invalid status"}, status=status.HTTP_400_BAD_REQUEST)
        old = model.status
        model.status = new_status
        model.save(update_fields=["status", "updated_at"])
        audit_event(
            request,
            entity_type="Model3D",
            entity_id=str(model.id),
            action="status_change",
            payload={"from": old, "to": new_status},
        )
        return Response(Model3DSerializer(model).data)

    @action(detail=True, methods=["GET"])
    def versions(self, request, pk=None):
        model = self.get_object()
        qs = model.versions.all().order_by("-version")
        return Response(Model3DVersionSerializer(qs, many=True).data)

    @action(detail=True, methods=["POST"], permission_classes=[IsAuthenticated, PositionCapabilityPermission])
    def upload_version(self, request, pk=None):
        model = self.get_object()
        ser = Model3DUploadSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        f = ser.validated_data["file"]
        data = f.read()

        max_version = model.versions.aggregate(v=Max("version"))["v"] or 0
        next_version = int(max_version) + 1
        file_name = ser.validated_data.get("file_name") or getattr(f, "name", f"model3d_{model.id}_v{next_version}")
        mime_type = ser.validated_data.get("mime_type") or getattr(f, "content_type", "") or ""
        checksum = Model3DVersion.sha256(data)

        v = Model3DVersion.objects.create(
            model3d=model,
            version=next_version,
            file_name=file_name,
            mime_type=mime_type,
            size=len(data),
            checksum=checksum,
            created_by=request.user,
            content=data,
        )
        if next_version > 1:
            model.file_updated_at = timezone.now()
            model.save(update_fields=["file_updated_at"])
        audit_event(
            request,
            entity_type="Model3DVersion",
            entity_id=str(v.id),
            action="upload",
            payload={"model3d_id": model.id, "version": next_version, "file_name": file_name, "size": len(data)},
        )
        return Response(Model3DVersionSerializer(v).data, status=status.HTTP_201_CREATED)

    @action(detail=True, methods=["GET"], url_path=r"download/(?P<version>\\d+)")
    def download(self, request, pk=None, version=None):
        model = self.get_object()
        v = model.versions.filter(version=int(version)).first()
        if not v:
            return Response({"error": "Not found"}, status=status.HTTP_404_NOT_FOUND)
        audit_event(
            request,
            entity_type="Model3DVersion",
            entity_id=str(v.id),
            action="download",
            payload={"model3d_id": model.id, "version": v.version, "file_name": v.file_name},
        )
        resp = HttpResponse(bytes(v.content), content_type=v.mime_type or "application/octet-stream")
        resp["Content-Disposition"] = f'attachment; filename="{v.file_name}"'
        return resp

