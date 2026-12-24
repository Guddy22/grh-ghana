from django.urls import path
from .views import Applications,ReviewApplication
urlpatterns=[path("onboarding/",Applications.as_view()),path("admin/onboarding/<int:pk>/",ReviewApplication.as_view())]
