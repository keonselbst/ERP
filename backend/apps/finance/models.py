from __future__ import annotations

from django.db import models

from apps.org.models import Department


class Currency(models.TextChoices):
    RUB = "RUB", "RUB"
    USD = "USD", "USD"
    EUR = "EUR", "EUR"


class Budget(models.Model):
    department = models.ForeignKey(Department, on_delete=models.PROTECT)
    period_start = models.DateField()
    period_end = models.DateField()
    planned_amount = models.DecimalField(max_digits=18, decimal_places=2)
    currency = models.CharField(max_length=3, choices=Currency.choices, default=Currency.RUB)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        indexes = [
            models.Index(fields=["department", "period_start", "period_end"]),
        ]


class PaymentStatus(models.TextChoices):
    DRAFT = "draft", "Черновик"
    CONFIRMED = "confirmed", "Подтвержден"
    CANCELED = "canceled", "Отменен"


class Payment(models.Model):
    counterparty = models.CharField(max_length=255)
    amount = models.DecimalField(max_digits=18, decimal_places=2)
    currency = models.CharField(max_length=3, choices=Currency.choices, default=Currency.RUB)
    paid_at = models.DateTimeField(null=True, blank=True)
    status = models.CharField(max_length=32, choices=PaymentStatus.choices, default=PaymentStatus.DRAFT)
    related_doc_id = models.BigIntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

