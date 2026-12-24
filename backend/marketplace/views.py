from rest_framework import generics,permissions,status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser,FormParser
from django.shortcuts import get_object_or_404
from .models import Product,Order
from .serializers import ProductSerializer,OrderSerializer
class IsAdmin(permissions.BasePermission):
    def has_permission(self,request,view): return bool(request.user and request.user.is_authenticated and (request.user.is_staff or request.user.role=="admin"))
class ProductList(generics.ListAPIView):
    serializer_class=ProductSerializer; permission_classes=[permissions.AllowAny]
    def get_queryset(self): return Product.objects.filter(is_active=True)
class CraftCreate(APIView):
    parser_classes=[MultiPartParser,FormParser]
    def post(self,request):
        d=request.data.copy()
        obj=Product.objects.create(id=d.get("id") or __import__("uuid").uuid4().hex,name=d["name"],category=d["category"],
          price_ghs=d["price_ghs"],summary=d["summary"],creator_name=d.get("creator_name",""),
          deliverables=d.getlist("deliverables") if hasattr(d,"getlist") else [],owner=request.user,
          image_url="/images/IMG_3736.jpg",is_active=bool(request.user.is_staff or request.user.role=="admin"))
        if request.FILES.get("cover"):
            from django.core.files.storage import default_storage
            from django.conf import settings
            image_path=default_storage.save("crafts/covers/"+request.FILES["cover"].name,request.FILES["cover"])
            obj.image_url=request.build_absolute_uri(settings.MEDIA_URL+image_path)
        if request.FILES.get("craft_file"): obj.craft_file=request.FILES["craft_file"]
        obj.save(); return Response(ProductSerializer(obj).data,status=201)
class AdminProducts(generics.ListAPIView):
    serializer_class=ProductSerializer; permission_classes=[IsAdmin]
    queryset=Product.objects.all()
class ProductApproval(APIView):
    permission_classes=[IsAdmin]
    def patch(self,request,pk):
        obj=get_object_or_404(Product,pk=pk); obj.is_active=bool(request.data.get("is_active")); obj.save()
        return Response(ProductSerializer(obj).data)
class OrdersView(APIView):
    def get(self,request):
        qs=Order.objects.all() if request.user.is_staff or request.user.role=="admin" else Order.objects.filter(user=request.user)
        return Response(OrderSerializer(qs.order_by("-created_at"),many=True).data)
class AdminOrderStatus(APIView):
    permission_classes=[IsAdmin]
    def patch(self,request,pk):
        obj=get_object_or_404(Order,pk=pk); next_status=request.data.get("status")
        if next_status in ["confirmed","delivered"] and obj.payment_status!="successful":
            return Response({"detail":"Payment must be verified before confirming or delivering."},status=400)
        obj.status=next_status; obj.save(); return Response(OrderSerializer(obj).data)

class MyCrafts(generics.ListAPIView):
    serializer_class=ProductSerializer
    def get_queryset(self): return Product.objects.filter(owner=self.request.user).order_by("-created_at")
