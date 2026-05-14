from __future__ import annotations

from django.db import models


class Material(models.Model):
    sku = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=255)
    unit = models.CharField(max_length=32, default="шт")
    min_stock = models.DecimalField(max_digits=18, decimal_places=3, default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class StockItem(models.Model):
    material = models.ForeignKey(Material, on_delete=models.PROTECT, related_name="stock")
    warehouse = models.CharField(max_length=128)
    on_hand = models.DecimalField(max_digits=18, decimal_places=3, default=0)
    reserved = models.DecimalField(max_digits=18, decimal_places=3, default=0)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = [("material", "warehouse")]


class MovementType(models.TextChoices):
    IN = "in", "Приход"
    OUT = "out", "Расход"
    ADJUST = "adjust", "Корректировка"


class MaterialMovement(models.Model):
    material = models.ForeignKey(Material, on_delete=models.PROTECT)
    warehouse = models.CharField(max_length=128)
    qty = models.DecimalField(max_digits=18, decimal_places=3)
    type = models.CharField(max_length=16, choices=MovementType.choices)
    occurred_at = models.DateTimeField()
    doc_id = models.BigIntegerField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

