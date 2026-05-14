from django.urls import include, path
from rest_framework.routers import DefaultRouter

from apps.employees.views import EmployeeViewSet
from apps.employees.me import me
from apps.employees.management_api import employees_manage, position_permissions, set_position_permissions

router = DefaultRouter()
router.register(r"employees", EmployeeViewSet, basename="employee")

urlpatterns = [
    path("me/", me),
    path("manage/", employees_manage),
    path("position-permissions/", position_permissions),
    path("position-permissions/set/", set_position_permissions),
    path("", include(router.urls)),
]

