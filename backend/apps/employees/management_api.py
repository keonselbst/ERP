from __future__ import annotations

import secrets
from typing import Any

from django.contrib.auth import get_user_model
from django.db import transaction
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.employees.models import Employee, PositionPermission
from apps.employees.permissions import has_position_permission
from apps.employees.serializers import EmployeeSerializer


def _deny():
    return Response({"error": "Недостаточно прав доступа"}, status=status.HTTP_403_FORBIDDEN)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def position_permissions(request):
    position = (request.query_params.get("position") or "").strip()
    if position:
        perm = PositionPermission.objects.filter(position_name=position).first()
        if not perm:
            return Response(
                {
                    "position_name": position,
                    "can_edit_employee_info": False,
                    "can_add_employees": False,
                    "can_delete_entities": False,
                    "can_view_departments": True,
                    "can_manage_departments": False,
                    "can_view_documents": True,
                    "can_manage_documents": False,
                    "can_set_document_status": False,
                    "can_upload_document_versions": False,
                    "can_download_document_versions": True,
                    "can_view_models3d": True,
                    "can_manage_models3d": False,
                    "can_set_model3d_status": False,
                    "can_upload_model3d_versions": False,
                    "can_download_model3d_versions": True,
                    "can_view_finance": False,
                    "can_manage_finance": False,
                    "can_view_costs": False,
                    "can_manage_costs": False,
                    "can_view_materials": False,
                    "can_manage_materials": False,
                }
            )
        return Response(
            {
                "position_name": perm.position_name,
                "can_edit_employee_info": perm.can_edit_employee_info,
                "can_add_employees": perm.can_add_employees,
                "can_delete_entities": perm.can_delete_entities,
                "can_view_departments": perm.can_view_departments,
                "can_manage_departments": perm.can_manage_departments,
                "can_view_documents": perm.can_view_documents,
                "can_manage_documents": perm.can_manage_documents,
                "can_set_document_status": perm.can_set_document_status,
                "can_upload_document_versions": perm.can_upload_document_versions,
                "can_download_document_versions": perm.can_download_document_versions,
                "can_view_models3d": perm.can_view_models3d,
                "can_manage_models3d": perm.can_manage_models3d,
                "can_set_model3d_status": perm.can_set_model3d_status,
                "can_upload_model3d_versions": perm.can_upload_model3d_versions,
                "can_download_model3d_versions": perm.can_download_model3d_versions,
                "can_view_finance": perm.can_view_finance,
                "can_manage_finance": perm.can_manage_finance,
                "can_view_costs": perm.can_view_costs,
                "can_manage_costs": perm.can_manage_costs,
                "can_view_materials": perm.can_view_materials,
                "can_manage_materials": perm.can_manage_materials,
            }
        )

    rows = PositionPermission.objects.all().order_by("position_name")
    return Response(
        {
            "results": [
                {
                    "position_name": r.position_name,
                    "can_edit_employee_info": r.can_edit_employee_info,
                    "can_add_employees": r.can_add_employees,
                    "can_delete_entities": r.can_delete_entities,
                    "can_view_departments": r.can_view_departments,
                    "can_manage_departments": r.can_manage_departments,
                    "can_view_documents": r.can_view_documents,
                    "can_manage_documents": r.can_manage_documents,
                    "can_set_document_status": r.can_set_document_status,
                    "can_upload_document_versions": r.can_upload_document_versions,
                    "can_download_document_versions": r.can_download_document_versions,
                    "can_view_models3d": r.can_view_models3d,
                    "can_manage_models3d": r.can_manage_models3d,
                    "can_set_model3d_status": r.can_set_model3d_status,
                    "can_upload_model3d_versions": r.can_upload_model3d_versions,
                    "can_download_model3d_versions": r.can_download_model3d_versions,
                    "can_view_finance": r.can_view_finance,
                    "can_manage_finance": r.can_manage_finance,
                    "can_view_costs": r.can_view_costs,
                    "can_manage_costs": r.can_manage_costs,
                    "can_view_materials": r.can_view_materials,
                    "can_manage_materials": r.can_manage_materials,
                }
                for r in rows
            ]
        }
    )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def set_position_permissions(request):
    if not has_position_permission(request.user, "can_edit_employee_info"):
        return _deny()

    payload = request.data or {}
    position_name = (payload.get("position_name") or "").strip()
    if not position_name:
        return Response({"error": "position_name is required"}, status=status.HTTP_400_BAD_REQUEST)

    obj, _ = PositionPermission.objects.get_or_create(position_name=position_name)
    obj.can_edit_employee_info = bool(payload.get("can_edit_employee_info", False))
    obj.can_add_employees = bool(payload.get("can_add_employees", False))
    obj.can_delete_entities = bool(payload.get("can_delete_entities", False))
    obj.can_view_departments = bool(payload.get("can_view_departments", True))
    obj.can_manage_departments = bool(payload.get("can_manage_departments", False))
    obj.can_view_documents = bool(payload.get("can_view_documents", True))
    obj.can_manage_documents = bool(payload.get("can_manage_documents", False))
    obj.can_set_document_status = bool(payload.get("can_set_document_status", False))
    obj.can_upload_document_versions = bool(payload.get("can_upload_document_versions", False))
    obj.can_download_document_versions = bool(payload.get("can_download_document_versions", True))
    obj.can_view_models3d = bool(payload.get("can_view_models3d", True))
    obj.can_manage_models3d = bool(payload.get("can_manage_models3d", False))
    obj.can_set_model3d_status = bool(payload.get("can_set_model3d_status", False))
    obj.can_upload_model3d_versions = bool(payload.get("can_upload_model3d_versions", False))
    obj.can_download_model3d_versions = bool(payload.get("can_download_model3d_versions", True))
    obj.can_view_finance = bool(payload.get("can_view_finance", False))
    obj.can_manage_finance = bool(payload.get("can_manage_finance", False))
    obj.can_view_costs = bool(payload.get("can_view_costs", False))
    obj.can_manage_costs = bool(payload.get("can_manage_costs", False))
    obj.can_view_materials = bool(payload.get("can_view_materials", False))
    obj.can_manage_materials = bool(payload.get("can_manage_materials", False))
    obj.save()
    return Response(
        {
            "position_name": obj.position_name,
            "can_edit_employee_info": obj.can_edit_employee_info,
            "can_add_employees": obj.can_add_employees,
            "can_delete_entities": obj.can_delete_entities,
            "can_view_departments": obj.can_view_departments,
            "can_manage_departments": obj.can_manage_departments,
            "can_view_documents": obj.can_view_documents,
            "can_manage_documents": obj.can_manage_documents,
            "can_set_document_status": obj.can_set_document_status,
            "can_upload_document_versions": obj.can_upload_document_versions,
            "can_download_document_versions": obj.can_download_document_versions,
            "can_view_models3d": obj.can_view_models3d,
            "can_manage_models3d": obj.can_manage_models3d,
            "can_set_model3d_status": obj.can_set_model3d_status,
            "can_upload_model3d_versions": obj.can_upload_model3d_versions,
            "can_download_model3d_versions": obj.can_download_model3d_versions,
            "can_view_finance": obj.can_view_finance,
            "can_manage_finance": obj.can_manage_finance,
            "can_view_costs": obj.can_view_costs,
            "can_manage_costs": obj.can_manage_costs,
            "can_view_materials": obj.can_view_materials,
            "can_manage_materials": obj.can_manage_materials,
        }
    )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated])
def employees_manage(request):
    User = get_user_model()

    if request.method == "GET":
        employees = list(Employee.objects.select_related("department").all().order_by("id"))
        by_username = {e.username: e for e in employees}
        users = User.objects.filter(username__in=list(by_username.keys())).only("id", "username", "email", "is_superuser")

        result: list[dict[str, Any]] = []
        for u in users:
            e = by_username.get(u.username)
            if not e:
                continue
            result.append(
                {
                    "user": {"id": u.id, "username": u.username, "email": u.email, "is_superuser": u.is_superuser},
                    "employee": EmployeeSerializer(e).data,
                }
            )
        return Response({"results": result})

    # POST: create or update user+employee
    payload = request.data or {}
    username = (payload.get("username") or "").strip()
    full_name = (payload.get("full_name") or "").strip()
    position = (payload.get("position") or "").strip()
    status_value = (payload.get("status") or "").strip()
    email = (payload.get("email") or "").strip()
    phone = (payload.get("phone") or "").strip()
    department = payload.get("department")
    password_provided = payload.get("password")  # optional (only used for explicit set/reset)
    personal_uid = payload.get("personal_uid")  # optional UUID string
    allowed_statuses = {"active", "on_vacation", "on_sick_leave", "terminated"}
    if status_value and status_value not in allowed_statuses:
        return Response({"error": "invalid status"}, status=status.HTTP_400_BAD_REQUEST)

    if not username or not full_name:
        return Response({"error": "username and full_name are required"}, status=status.HTTP_400_BAD_REQUEST)

    generated_password = None
    user_exists = User.objects.filter(username=username).exists()
    if user_exists:
        if not has_position_permission(request.user, "can_edit_employee_info"):
            return _deny()
    else:
        if not has_position_permission(request.user, "can_add_employees"):
            return _deny()

    with transaction.atomic():
        user, created = User.objects.get_or_create(username=username, defaults={"email": email})
        if email and user.email != email:
            user.email = email
        if created:
            if password_provided:
                user.set_password(password_provided)
            else:
                generated_password = secrets.token_urlsafe(12)
                user.set_password(generated_password)
            user.is_staff = True
        else:
            # allow password reset when explicitly provided
            if password_provided:
                user.set_password(password_provided)
        user.save()

        emp, _ = Employee.objects.get_or_create(
            username=username,
            defaults={
                "full_name": full_name,
                "email": email,
                "phone": phone,
                "department_id": department if department else None,
                "position": position,
                "status": status_value or "active",
                "personal_uid": personal_uid if personal_uid else None,
            },
        )
        emp.full_name = full_name
        emp.email = email
        emp.phone = phone
        emp.department_id = department if department else None
        emp.position = position
        if status_value:
            emp.status = status_value
        if personal_uid:
            emp.personal_uid = personal_uid
        emp.save()

    return Response(
        {
            "user": {"id": user.id, "username": user.username, "email": user.email},
            "employee": EmployeeSerializer(emp).data,
            "generated_password": generated_password,
        },
        status=status.HTTP_201_CREATED,
    )

