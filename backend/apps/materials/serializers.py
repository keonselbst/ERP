from rest_framework import serializers

from apps.materials.models import Material, StockItem, MaterialMovement


class MaterialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Material
        fields = ["id", "sku", "name", "unit", "min_stock", "created_at", "updated_at"]


class StockItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = StockItem
        fields = ["id", "material", "warehouse", "on_hand", "reserved", "updated_at"]


class MaterialMovementSerializer(serializers.ModelSerializer):
    class Meta:
        model = MaterialMovement
        fields = ["id", "material", "warehouse", "qty", "type", "occurred_at", "doc_id", "created_at"]

