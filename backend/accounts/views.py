from rest_framework import generics, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from .serializers import RegisterSerializer,EmailTokenSerializer
class RegisterView(generics.CreateAPIView):
    serializer_class=RegisterSerializer; permission_classes=[permissions.AllowAny]
class LoginView(TokenObtainPairView):
    serializer_class=EmailTokenSerializer; permission_classes=[permissions.AllowAny]
class MeView(APIView):
    def get(self,request):
        u=request.user
        return Response({"id":str(u.id),"email":u.email,"first_name":u.first_name,"last_name":u.last_name,"role":u.role,"is_staff":u.is_staff})
class LogoutView(APIView):
    def post(self,request):
        try: RefreshToken(request.data["refresh"]).blacklist()
        except Exception: pass
        return Response({"detail":"Signed out"})
