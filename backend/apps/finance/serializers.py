from rest_framework import serializers

from apps.finance.models import Budget, Payment


class BudgetSerializer(serializers.ModelSerializer):
    class Meta:
        model = Budget
        fields = ["id", "department", "period_start", "period_end", "planned_amount", "currency", "created_at", "updated_at"]


class PaymentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Payment
        fields = [
            "id",
            "counterparty",
            "amount",
            "currency",
            "paid_at",
            "status",
            "related_doc_id",
            "created_at",
            "updated_at",
        ]

