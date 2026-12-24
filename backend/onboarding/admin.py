from django.contrib import admin
from .models import OnboardingProfile
@admin.register(OnboardingProfile)
class OnboardingAdmin(admin.ModelAdmin):
 list_display=("full_name","email","account_type","status","created_at"); list_filter=("status","account_type"); search_fields=("full_name","email","phone")
