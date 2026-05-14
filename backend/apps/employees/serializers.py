from rest_framework import serializers

from apps.employees.models import Employee
from apps.org.models import Department


class EmployeeSerializer(serializers.ModelSerializer):
    department_name = serializers.SerializerMethodField()

    def get_department_name(self, obj: Employee):
        if not obj.department_id:
            return None
        # avoid extra query if select_related is used
        dep: Department | None = getattr(obj, "department", None)
        return dep.name if dep else None

    class Meta:
        model = Employee
        fields = [
            "id",
            "ad_guid",
            "username",
            "full_name",
            "personal_uid",
            "email",
            "phone",
            "department",
            "department_name",
            "position",
            "status",
            "hired_at",
            "fired_at",
            "created_at",
            "updated_at",
        ]

