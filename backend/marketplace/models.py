from django.conf import settings
from django.db import models
class Product(models.Model):
    id=models.CharField(primary_key=True,max_length=100)
    name=models.CharField(max_length=180); category=models.CharField(max_length=80)
    price_ghs=models.DecimalField(max_digits=12,decimal_places=2); summary=models.TextField()
    image_url=models.TextField(blank=True); badge=models.CharField(max_length=80,blank=True,null=True)
    creator_name=models.CharField(max_length=180,blank=True); deliverables=models.JSONField(default=list,blank=True)
    owner=models.ForeignKey(settings.AUTH_USER_MODEL,null=True,blank=True,on_delete=models.SET_NULL)
    craft_file=models.FileField(upload_to="crafts/files/",blank=True,null=True)
    is_active=models.BooleanField(default=True); created_at=models.DateTimeField(auto_now_add=True)
    class Meta: ordering=["-created_at"]
class Order(models.Model):
    STATUS=[("pending","Pending"),("confirmed","Confirmed"),("delivered","Delivered"),("cancelled","Cancelled")]
    PAYMENT=[("unverified","Unverified"),("pending","Pending"),("successful","Successful"),("failed","Failed"),("abandoned","Abandoned"),("refunded","Refunded")]
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="orders")
    customer_email=models.EmailField(); product=models.ForeignKey(Product,null=True,on_delete=models.SET_NULL)
    product_id_snapshot=models.CharField(max_length=100); product_name=models.CharField(max_length=180)
    category=models.CharField(max_length=80); amount_ghs=models.DecimalField(max_digits=12,decimal_places=2)
    currency=models.CharField(max_length=3,default="GHS"); payment_method=models.CharField(max_length=100)
    status=models.CharField(max_length=20,choices=STATUS,default="pending")
    payment_status=models.CharField(max_length=20,choices=PAYMENT,default="unverified")
    payment_reference=models.CharField(max_length=100,unique=True,null=True,blank=True)
    notes=models.CharField(max_length=1000,blank=True); paid_at=models.DateTimeField(null=True,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
