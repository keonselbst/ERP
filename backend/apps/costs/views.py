from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.employees.permissions import PositionCapabilityPermission
from apps.costs.models import Expense
from apps.costs.serializers import ExpenseSerializer


class ExpenseViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_costs"
    method_capabilities = {
        "POST": "can_manage_costs",
        "PUT": "can_manage_costs",
        "PATCH": "can_manage_costs",
        "DELETE": "can_delete_entities",
    }

    queryset = Expense.objects.select_related("department", "employee").all().order_by("-occurred_at", "-id")
    serializer_class = ExpenseSerializer
    filterset_fields = ["department", "status", "currency", "category"]
    search_fields = ["description", "category"]
    ordering_fields = ["id", "occurred_at", "amount", "status"]

