from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.org.models import Department
from apps.org.serializers import DepartmentSerializer
from apps.employees.permissions import PositionCapabilityPermission


class DepartmentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_departments"
    method_capabilities = {
        "POST": "can_manage_departments",
        "PUT": "can_manage_departments",
        "PATCH": "can_manage_departments",
        "DELETE": "can_delete_entities",
    }

    queryset = Department.objects.all().order_by("id")
    serializer_class = DepartmentSerializer
    filterset_fields = []
    search_fields = ["name"]
    ordering_fields = ["id", "name", "created_at"]

