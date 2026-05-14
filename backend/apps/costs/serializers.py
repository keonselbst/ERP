from rest_framework import serializers

from apps.costs.models import Expense


class ExpenseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expense
        fields = [
            "id",
            "department",
            "employee",
            "category",
            "amount",
            "currency",
            "occurred_at",
            "description",
            "status",
            "created_at",
            "updated_at",
        ]

