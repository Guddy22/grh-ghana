from django.urls import path
from .views import InitializePayment,VerifyPayment,PaystackWebhook
urlpatterns=[path("initialize/",InitializePayment.as_view()),path("verify/",VerifyPayment.as_view()),path("webhook/",PaystackWebhook.as_view())]
