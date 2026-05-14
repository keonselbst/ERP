from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.materials.views import MaterialMovementViewSet, MaterialViewSet, StockItemViewSet

router = DefaultRouter()
router.register(r"materials", MaterialViewSet, basename="material")
router.register(r"stock", StockItemViewSet, basename="stock")
router.register(r"movements", MaterialMovementViewSet, basename="movement")

urlpatterns = [
    path("", include(router.urls)),
]

