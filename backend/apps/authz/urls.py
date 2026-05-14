from django.contrib.auth import authenticate, login as dj_login, logout as dj_logout
from django.views.decorators.csrf import ensure_csrf_cookie
from django.urls import path

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


@api_view(["GET"])
@ensure_csrf_cookie
def csrf(request):
    # Forces csrftoken cookie to exist so SPA can send X-CSRFToken on POST.
    return Response({"ok": True})


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        password = request.data.get("password") or ""
        user = authenticate(request, username=username, password=password)
        if not user:
            return Response({"error": "invalid_credentials"}, status=400)
        dj_login(request, user)
        return Response({"username": user.username})


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    dj_logout(request)
    return Response(status=204)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def whoami(request):
    return Response({"username": request.user.username})


urlpatterns = [
    path("csrf/", csrf),
    path("login/", LoginView.as_view()),
    path("logout/", logout),
    path("whoami/", whoami),
]

