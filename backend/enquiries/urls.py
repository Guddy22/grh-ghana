from django.urls import path
from .views import ContactCreate,ContactAdmin
urlpatterns=[path("contact/",ContactCreate.as_view()),path("admin/enquiries/",ContactAdmin.as_view())]
