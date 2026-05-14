from __future__ import annotations

from django.db import models

from apps.employees.models import Employee
from apps.finance.models import Currency
from apps.org.models import Department


class ExpenseStatus(models.TextChoices):
    DRAFT = "draft", "Черновик"
    IN_REVIEW = "in_review", "На согласовании"
    APPROVED = "approved", "Утвержден"
    REJECTED = "rejected", "Отклонен"


class Expense(models.Model):
    department = models.ForeignKey(Department, on_delete=models.PROTECT)
    employee = models.ForeignKey(Employee, null=True, blank=True, on_delete=models.SET_NULL)
    category = models.CharField(max_length=128)
    amount = models.DecimalField(max_digits=18, decimal_places=2)
    currency = models.CharField(max_length=3, choices=Currency.choices, default=Currency.RUB)
    occurred_at = models.DateTimeField()
    description = models.TextField(blank=True, default="")
    status = models.CharField(max_length=32, choices=ExpenseStatus.choices, default=ExpenseStatus.DRAFT)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["department", "occurred_at"]),
            models.Index(fields=["status", "occurred_at"]),
        ]

