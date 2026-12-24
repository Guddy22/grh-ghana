from django.contrib import admin
from .models import Product,Order
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
 list_display=("name","category","price_ghs","is_active","created_at"); list_filter=("category","is_active"); search_fields=("name","creator_name")
@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
 list_display=("id","customer_email","product_name","amount_ghs","payment_status","status","created_at")
 list_filter=("payment_status","status"); search_fields=("customer_email","payment_reference")
