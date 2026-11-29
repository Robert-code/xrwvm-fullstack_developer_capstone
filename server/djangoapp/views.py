
import json
import os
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

# --------------------------------------------------
# NODE.JS API CONNECTION
# --------------------------------------------------

from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError
from urllib.parse import quote

NODE_API_URL = os.getenv("NODE_API_URL", "http://127.0.0.1:3030")


def _node_api(path, method="GET", payload=None):
    body = json.dumps(payload).encode("utf-8") if payload is not None else None

    req = Request(
        NODE_API_URL + path,
        data=body,
        headers={"Content-Type": "application/json"},
        method=method
    )

    try:
        with urlopen(req, timeout=15) as response:
            result = json.loads(response.read().decode("utf-8"))
            return JsonResponse(
                result,
                safe=not isinstance(result, list),
                status=response.status
            )

    except HTTPError as error:
        try:
            result = json.loads(error.read().decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            result = {"error": "Node.js API request failed"}

        return JsonResponse(
            result,
            safe=not isinstance(result, list),
            status=error.code
        )

    except URLError as error:
        return JsonResponse({
            "error": "Could not connect to Node.js API",
            "details": str(error.reason)
        }, status=502)

    except (json.JSONDecodeError, UnicodeDecodeError):
        return JsonResponse({
            "error": "Invalid response from Node.js API"
        }, status=502)


# --------------------------------------------------
# DEALERSHIP VIEWS
# --------------------------------------------------

def get_dealerships(request, state=None):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    if state:
        return _node_api("/fetchDealers/" + quote(state))

    return _node_api("/fetchDealers")


def get_dealer_details(request, dealer_id):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    return _node_api(f"/fetchDealer/{dealer_id}")


def get_dealer_reviews(request, dealer_id):
    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    return _node_api(f"/fetchReviews/dealer/{dealer_id}")


@csrf_exempt
def add_review(request):
    if request.method != "POST":
        return JsonResponse({"error": "POST method required"}, status=405)

    try:
        data = json.loads(request.body)
    except (json.JSONDecodeError, TypeError):
        return JsonResponse({"error": "Invalid JSON data"}, status=400)

    if not isinstance(data, dict):
        return JsonResponse({"error": "JSON object required"}, status=400)

    review_text = data.get("review")
    if not isinstance(review_text, str) or not review_text.strip():
        return JsonResponse({"error": "Review text is required"}, status=400)

    # Analyze the review using the Flask sentiment service
    sentiment_base_url = os.getenv(
        "SENTIMENT_API_URL",
        "http://127.0.0.1:5000"
    )
    sentiment_url = (
        sentiment_base_url.rstrip("/")
        + "/analyze/"
        + quote(review_text, safe="")
    )

    try:
        sentiment_request = Request(
            sentiment_url,
            headers={"Accept": "application/json"},
            method="GET"
        )

        with urlopen(sentiment_request, timeout=10) as response:
            sentiment_result = json.loads(
                response.read().decode("utf-8")
            )

        sentiment = sentiment_result.get("sentiment")
        if sentiment not in ("positive", "negative", "neutral"):
            return JsonResponse(
                {"error": "Invalid sentiment response"},
                status=502
            )

    except (HTTPError, URLError, TimeoutError, json.JSONDecodeError) as error:
        logger.exception("Sentiment analyzer request failed")
        return JsonResponse({
            "error": "Sentiment analyzer unavailable",
            "details": str(error)
        }, status=502)

    # Send the review and its sentiment to the Node.js API
    data["sentiment"] = sentiment
    return _node_api("/insert_review", method="POST", payload=data)


def get_cars(request):
    from .models import CarModel

    if request.method != "GET":
        return JsonResponse({"error": "GET method required"}, status=405)

    models = CarModel.objects.select_related("car_make").all()
    results = [
        {"CarModel": item.name, "CarMake": item.car_make.name}
        for item in models
    ]
    return JsonResponse({"CarModels": results})

