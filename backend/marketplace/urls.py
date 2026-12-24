from django.urls import path
from .views import ProductList,CraftCreate,AdminProducts,ProductApproval,OrdersView,AdminOrderStatus,MyCrafts
urlpatterns=[path("products/",ProductList.as_view()),path("crafts/",CraftCreate.as_view()),path("my/crafts/",MyCrafts.as_view()),path("admin/products/",AdminProducts.as_view()),path("admin/products/<str:pk>/approval/",ProductApproval.as_view()),path("orders/",OrdersView.as_view()),path("admin/orders/<int:pk>/status/",AdminOrderStatus.as_view())]
