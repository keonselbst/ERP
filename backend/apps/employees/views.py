from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.employees.models import Employee
from apps.employees.serializers import EmployeeSerializer
from apps.employees.permissions import EmployeeWritePermission


class EmployeeViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, EmployeeWritePermission]
    queryset = Employee.objects.select_related("department").all().order_by("id")
    serializer_class = EmployeeSerializer
    filterset_fields = ["department", "status"]
    search_fields = ["username", "full_name", "email", "phone", "position"]
    ordering_fields = ["id", "username", "full_name", "created_at"]

