from rest_framework import generics,permissions,serializers
from .models import ContactSubmission
class ContactSerializer(serializers.ModelSerializer):
 class Meta: model=ContactSubmission; fields="__all__"; read_only_fields=("id","created_at")
class ContactCreate(generics.CreateAPIView):
 queryset=ContactSubmission.objects.all(); serializer_class=ContactSerializer; permission_classes=[permissions.AllowAny]
class ContactAdmin(generics.ListAPIView):
 queryset=ContactSubmission.objects.all().order_by("-created_at"); serializer_class=ContactSerializer
 def get_permissions(self):
  from rest_framework.permissions import BasePermission
  class IsCompanyStaff(BasePermission):
   def has_permission(self, request, view):
    return bool(request.user and request.user.is_authenticated and (request.user.is_staff or request.user.role == "admin"))
  return [IsCompanyStaff()]
