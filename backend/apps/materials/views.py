from __future__ import annotations

from decimal import Decimal

from django.db import transaction
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.employees.permissions import PositionCapabilityPermission
from apps.materials.models import Material, MaterialMovement, MovementType, StockItem
from apps.materials.serializers import (
    MaterialMovementSerializer,
    MaterialSerializer,
    StockItemSerializer,
)


class MaterialViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_materials"
    method_capabilities = {
        "POST": "can_manage_materials",
        "PUT": "can_manage_materials",
        "PATCH": "can_manage_materials",
        "DELETE": "can_delete_entities",
    }

    queryset = Material.objects.all().order_by("id")
    serializer_class = MaterialSerializer
    search_fields = ["sku", "name"]
    ordering_fields = ["id", "sku", "name", "created_at"]


class StockItemViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_materials"

    queryset = StockItem.objects.select_related("material").all().order_by("material_id", "warehouse")
    serializer_class = StockItemSerializer
    filterset_fields = ["warehouse", "material"]
    search_fields = ["warehouse", "material__sku", "material__name"]


class MaterialMovementViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated, PositionCapabilityPermission]
    read_capability = "can_view_materials"
    method_capabilities = {
        "POST": "can_manage_materials",
        "PUT": "can_manage_materials",
        "PATCH": "can_manage_materials",
        "DELETE": "can_delete_entities",
    }
    action_capabilities = {
        "apply": "can_manage_materials",
    }

    queryset = MaterialMovement.objects.select_related("material").all().order_by("-occurred_at", "-id")
    serializer_class = MaterialMovementSerializer
    filterset_fields = ["warehouse", "material", "type"]
    ordering_fields = ["id", "occurred_at", "qty", "type"]

    @action(detail=False, methods=["POST"])
    def apply(self, request):
        """
        Apply a movement and update stock. This is MVP-level; later we'll add validations and approvals.
        """
        ser = MaterialMovementSerializer(data=request.data)
        ser.is_valid(raise_exception=True)
        data = ser.validated_data

        with transaction.atomic():
            mv = MaterialMovement.objects.create(**data)
            stock, _ = StockItem.objects.select_for_update().get_or_create(
                material=mv.material, warehouse=mv.warehouse, defaults={"on_hand": Decimal("0"), "reserved": Decimal("0")}
            )
            if mv.type == MovementType.IN:
                stock.on_hand = stock.on_hand + mv.qty
            elif mv.type == MovementType.OUT:
                stock.on_hand = stock.on_hand - mv.qty
            else:
                stock.on_hand = mv.qty
            stock.save(update_fields=["on_hand", "updated_at"])

        return Response(MaterialMovementSerializer(mv).data, status=status.HTTP_201_CREATED)

