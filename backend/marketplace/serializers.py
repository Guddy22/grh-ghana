from rest_framework import serializers
from .models import Product,Order
class ProductSerializer(serializers.ModelSerializer):
    price_ghs=serializers.DecimalField(max_digits=12,decimal_places=2)
    class Meta: model=Product; fields="__all__"
class OrderSerializer(serializers.ModelSerializer):
    id=serializers.CharField(read_only=True)
    amount_ghs=serializers.FloatField(read_only=True)
    user_id=serializers.CharField(source="user.id",read_only=True)
    product_id=serializers.CharField(source="product_id_snapshot",read_only=True)
    class Meta: model=Order; fields=("id","user_id","customer_email","product_id","product_name","category","amount_ghs","currency","payment_method","status","payment_status","payment_reference","notes","created_at")
