import hashlib,hmac,json,uuid,requests
from decimal import Decimal
from django.conf import settings
from django.utils import timezone
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated,AllowAny
from rest_framework.response import Response
from rest_framework import status
from marketplace.models import Product,Order
from marketplace.serializers import OrderSerializer
class InitializePayment(APIView):
 permission_classes=[IsAuthenticated]
 def post(self,request):
  secret=settings.PAYSTACK_SECRET_KEY
  if not secret: return Response({"error":"Paystack is not configured on the server."},status=503)
  product=get_object_or_404(Product,pk=request.data.get("product_id"),is_active=True)
  method=request.data.get("payment_method")
  if method not in ("momo","card"): return Response({"error":"Invalid payment method."},status=400)
  reference="GRH-"+str(uuid.uuid4())
  method_label="Mobile Money (MTN / Telecel / AT)" if method=="momo" else "Bank Card (Visa / Mastercard)"
  order=Order.objects.create(user=request.user,customer_email=request.user.email,product=product,
   product_id_snapshot=product.pk,product_name=product.name,category=product.category,
   amount_ghs=product.price_ghs,payment_method=method_label,status="pending",payment_status="pending",
   payment_reference=reference,notes=str(request.data.get("notes",""))[:1000])
  payload={"email":request.user.email,"amount":int(Decimal(product.price_ghs)*100),"currency":"GHS",
   "reference":reference,"channels":["mobile_money"] if method=="momo" else ["card"],
   "callback_url":settings.PAYSTACK_CALLBACK_URL,"metadata":{"order_reference":reference,"order_id":order.id}}
  try:
   r=requests.post("https://api.paystack.co/transaction/initialize",json=payload,
    headers={"Authorization":f"Bearer {secret}"},timeout=20); data=r.json()
   if not r.ok or not data.get("status"): raise ValueError(data.get("message","Paystack initialization failed"))
   return Response({"authorization_url":data["data"]["authorization_url"],"reference":reference})
  except Exception as exc:
   order.payment_status="failed"; order.status="cancelled"; order.save()
   return Response({"error":str(exc)},status=502)
class VerifyPayment(APIView):
 permission_classes=[IsAuthenticated]
 def get(self,request):
  reference=request.query_params.get("reference","")
  order=get_object_or_404(Order, payment_reference=reference,user=request.user)
  if not settings.PAYSTACK_SECRET_KEY: return Response({"error":"Payment gateway unavailable"},status=503)
  r=requests.get(f"https://api.paystack.co/transaction/verify/{reference}",
   headers={"Authorization":f"Bearer {settings.PAYSTACK_SECRET_KEY}"},timeout=20)
  data=r.json().get("data",{})
  if not r.ok or data.get("status")!="success" or data.get("currency")!="GHS" or int(data.get("amount",0)) != int(order.amount_ghs*100):
   return Response({"error":"Payment has not been verified."},status=400)
  order.payment_status="successful"; order.status="confirmed"; order.paid_at=timezone.now(); order.save()
  return Response(OrderSerializer(order).data)
class PaystackWebhook(APIView):
 permission_classes=[AllowAny]; authentication_classes=[]
 def post(self,request):
  raw=request.body; sig=request.headers.get("x-paystack-signature","")
  secret=settings.PAYSTACK_SECRET_KEY
  expected=hmac.new(secret.encode(),raw,hashlib.sha512).hexdigest()
  if not secret or not hmac.compare_digest(expected,sig): return Response({"detail":"Invalid signature"},status=401)
  try: event=json.loads(raw); data=event.get("data",{}); ref=data.get("reference")
  except Exception: return Response(status=400)
  if event.get("event") not in ("charge.success","charge.failed"): return Response(status=200)
  order=Order.objects.filter(payment_reference=ref).first()
  if not order: return Response(status=404)
  if event["event"]=="charge.failed":
   if order.payment_status=="pending": order.payment_status="failed"; order.status="cancelled"; order.save()
   return Response(status=200)
  # Independently verify with Paystack API, never trust webhook payload alone.
  try:
   r=requests.get(f"https://api.paystack.co/transaction/verify/{ref}",headers={"Authorization":f"Bearer {secret}"},timeout=20)
   verified=r.json().get("data",{})
   if not r.ok or verified.get("status")!="success" or verified.get("currency")!="GHS" or int(verified.get("amount",0))!=int(order.amount_ghs*100): return Response({"detail":"Verification failed"},status=400)
   order.payment_status="successful"; order.status="confirmed"; order.paid_at=timezone.now(); order.save()
   return Response({"detail":"OK"})
  except Exception: return Response(status=502)
