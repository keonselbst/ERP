from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.docs.views import DocumentViewSet

router = DefaultRouter()
router.register(r"documents", DocumentViewSet, basename="document")

urlpatterns = [
    path("", include(router.urls)),
]

