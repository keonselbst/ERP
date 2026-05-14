from __future__ import annotations

from dataclasses import dataclass
from typing import Iterable

from django.contrib.auth.models import Group
from rest_framework.permissions import BasePermission, SAFE_METHODS

from apps.authz.models import LdapGroupRoleMapping, Role, UserRole


@dataclass(frozen=True)
class RoleContext:
    roles: set[str]


def get_user_roles(user) -> RoleContext:
    if not user or not user.is_authenticated:
        return RoleContext(roles=set())

    group_dns: set[str] = set()
    # AUTH_LDAP_MIRROR_GROUPS stores group *names* by default; we keep mapping flexible:
    # user.groups contains Django group names; mapping can be either DN or name.
    group_names = set(Group.objects.filter(user=user).values_list("name", flat=True))
    group_dns |= group_names

    mapped = set(
        LdapGroupRoleMapping.objects.filter(ldap_group_dn__in=group_dns).values_list("role", flat=True)
    )
    mapped |= set(UserRole.objects.filter(user=user).values_list("role", flat=True))
    if user.is_superuser:
        mapped.add(Role.ADMIN)
    if not mapped:
        mapped.add(Role.VIEWER)
    return RoleContext(roles=mapped)


class HasAnyRole(BasePermission):
    required_roles: Iterable[str] = ()

    def has_permission(self, request, view) -> bool:
        ctx = get_user_roles(request.user)
        required = set(getattr(view, "required_roles", self.required_roles) or [])
        if not required:
            return True
        return bool(ctx.roles.intersection(required))


class HasAnyRoleOrReadOnly(BasePermission):
    """
    Read is allowed for any authenticated user.
    Write (POST/PUT/PATCH/DELETE) requires one of `view.required_roles`.
    """

    required_roles: Iterable[str] = ()

    def has_permission(self, request, view) -> bool:
        # Allow read-only actions for authenticated users.
        if request.method in SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)

        ctx = get_user_roles(request.user)
        required = set(getattr(view, "required_roles", self.required_roles) or [])
        if not required:
            return False
        return bool(ctx.roles.intersection(required))

