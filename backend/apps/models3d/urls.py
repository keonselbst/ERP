from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.models3d.views import Model3DFolderViewSet, Model3DViewSet

router = DefaultRouter()
router.register(r"folders", Model3DFolderViewSet, basename="model3d-folder")
router.register(r"models3d", Model3DViewSet, basename="model3d")

urlpatterns = [
    path("", include(router.urls)),
]

