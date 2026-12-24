from rest_framework import generics,permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from django.utils import timezone
from .models import OnboardingProfile
class AdminOnly(permissions.BasePermission):
 def has_permission(self,request,view): return request.user.is_authenticated and (request.user.is_staff or request.user.role=="admin")
class Applications(generics.ListCreateAPIView):
 permission_classes=[permissions.AllowAny]
 def get_queryset(self): return OnboardingProfile.objects.all().order_by("-created_at")
 def list(self,request,*a,**kw):
  if not (request.user.is_authenticated and (request.user.is_staff or request.user.role=="admin")): return Response({"detail":"Forbidden"},status=403)
  return super().list(request,*a,**kw)
 def get_serializer_class(self):
  from rest_framework import serializers
  class S(serializers.ModelSerializer):
   class Meta: model=OnboardingProfile; fields="__all__"; read_only_fields=("status","reviewed_at","reviewed_by")
  return S
 def perform_create(self,serializer): serializer.save(user=self.request.user if self.request.user.is_authenticated else None)
class ReviewApplication(APIView):
 permission_classes=[AdminOnly]
 def patch(self,request,pk):
  from django.shortcuts import get_object_or_404
  row=get_object_or_404(OnboardingProfile,pk=pk); status_value=request.data.get("status")
  if status_value not in ["approved","rejected","suspended"]: return Response({"detail":"Invalid status"},status=400)
  row.status=status_value; row.reviewed_at=timezone.now(); row.reviewed_by=request.user; row.save()
  return Response({"id":row.id,"status":row.status,"reviewed_at":row.reviewed_at})
