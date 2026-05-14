from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.employees.serializers import EmployeeSerializer
from apps.employees.services import sync_employee_from_user


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def me(request):
    employee = sync_employee_from_user(request.user)
    return Response(
        {
            "user": {"id": request.user.id, "username": request.user.username, "email": request.user.email},
            "employee": EmployeeSerializer(employee).data,
        }
    )

