from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.finance.views import BudgetViewSet, PaymentViewSet

router = DefaultRouter()
router.register(r"budgets", BudgetViewSet, basename="budget")
router.register(r"payments", PaymentViewSet, basename="payment")

urlpatterns = [
    path("", include(router.urls)),
]

