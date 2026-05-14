from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated

from apps.employees.permissions import PositionCapabilityPermission
from apps.finance.models import Budget, Payment
from apps.finance.serializers import BudgetSerializer, PaymentSerializer


class BudgetViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_finance"
    method_capabilities = {
        "POST": "can_manage_finance",
        "PUT": "can_manage_finance",
        "PATCH": "can_manage_finance",
        "DELETE": "can_delete_entities",
    }

    queryset = Budget.objects.select_related("department").all().order_by("-id")
    serializer_class = BudgetSerializer
    filterset_fields = ["department", "currency"]
    ordering_fields = ["id", "period_start", "period_end", "planned_amount"]


class PaymentViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_finance"
    method_capabilities = {
        "POST": "can_manage_finance",
        "PUT": "can_manage_finance",
        "PATCH": "can_manage_finance",
        "DELETE": "can_delete_entities",
    }

    queryset = Payment.objects.all().order_by("-id")
    serializer_class = PaymentSerializer
    filterset_fields = ["status", "currency"]
    search_fields = ["counterparty"]
    ordering_fields = ["id", "paid_at", "amount", "status"]

