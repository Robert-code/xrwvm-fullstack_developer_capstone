
import json
import logging

from django.http import JsonResponse
from django.contrib.auth import login, authenticate, logout
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt


# Logger
logger = logging.getLogger(__name__)


# --------------------------------------------------
# LOGIN VIEW
# --------------------------------------------------

@csrf_exempt
def login_user(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)

        username = data.get("userName", "").strip()
        password = data.get("password", "")

        user = authenticate(
            request,
            username=username,
            password=password
        )

        if user is not None:
            login(request, user)
            return JsonResponse({
                "userName": username,
                "status": "Authenticated"
            })

        return JsonResponse({
            "userName": "",
            "status": False,
            "error": "Invalid username or password"
        }, status=401)

    except (json.JSONDecodeError, TypeError, AttributeError):
        return JsonResponse({"error": "Invalid request data"}, status=400)


# --------------------------------------------------
# LOGOUT VIEW
# --------------------------------------------------

@csrf_exempt
def logout_request(request):
    logout(request)

    return JsonResponse({
        "userName": ""
    })


# --------------------------------------------------
# REGISTRATION VIEW
# --------------------------------------------------

@csrf_exempt
def registration(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)

        username = data.get("userName", "").strip()
        password = data.get("password", "")
        first_name = data.get("firstName", "").strip()
        last_name = data.get("lastName", "").strip()
        email = data.get("email", "").strip()

        if not username or not password:
            return JsonResponse({
                "error": "Username and password are required"
            }, status=400)

        if User.objects.filter(username=username).exists():
            return JsonResponse({
                "error": "Already Registered"
            })

        user = User.objects.create_user(
            username=username,
            password=password,
            first_name=first_name,
            last_name=last_name,
            email=email
        )

        authenticated_user = authenticate(
            request,
            username=username,
            password=password
        )

        if authenticated_user is not None:
            login(request, authenticated_user)

            return JsonResponse({
                "userName": user.username,
                "status": True
            })

        return JsonResponse({
            "error": "Authentication failed"
        }, status=400)

    except (json.JSONDecodeError, TypeError, AttributeError):
        return JsonResponse({
            "error": "Invalid registration data"
        }, status=400)


# --------------------------------------------------
# DEALERSHIP VIEWS
# These will be implemented in the later capstone labs.
# --------------------------------------------------

# def get_dealerships(request):
#     pass

# def get_dealer_reviews(request, dealer_id):
#     pass

# def get_dealer_details(request, dealer_id):
#     pass

# def add_review(request):
#     pass
