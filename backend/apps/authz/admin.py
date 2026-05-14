from django.contrib import admin

from apps.authz.models import LdapGroupRoleMapping, UserRole


@admin.register(LdapGroupRoleMapping)
class LdapGroupRoleMappingAdmin(admin.ModelAdmin):
    list_display = ("id", "ldap_group_dn", "role", "updated_at")
    search_fields = ("ldap_group_dn",)
    list_filter = ("role",)


@admin.register(UserRole)
class UserRoleAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "role", "created_at")
    search_fields = ("user__username", "user__email")
    list_filter = ("role",)

