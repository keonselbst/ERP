from django.urls import include, path

urlpatterns = [
    path("org/", include("apps.org.urls")),
    path("employees/", include("apps.employees.urls")),
    path("auth/", include("apps.authz.urls")),
    path("docs/", include("apps.docs.urls")),
    path("models3d/", include("apps.models3d.urls")),
    path("finance/", include("apps.finance.urls")),
    path("costs/", include("apps.costs.urls")),
    path("materials/", include("apps.materials.urls")),
]

