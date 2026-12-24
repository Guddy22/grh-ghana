from django.conf import settings
from django.db import models
class OnboardingProfile(models.Model):
    TYPES=[(x,x) for x in ["Customer","Artist","DJ","Music Producer","Sound Engineer","Photographer","Promoter","Event Organiser","Other"]]
    STATUS=[("pending","Pending"),("approved","Approved"),("rejected","Rejected"),("suspended","Suspended")]
    user=models.ForeignKey(settings.AUTH_USER_MODEL,null=True,blank=True,on_delete=models.SET_NULL)
    full_name=models.CharField(max_length=180); email=models.EmailField(); phone=models.CharField(max_length=40)
    account_type=models.CharField(max_length=40,choices=TYPES); stage_name=models.CharField(max_length=180,blank=True)
    genre=models.CharField(max_length=180,blank=True); location=models.CharField(max_length=180,blank=True)
    social_links=models.TextField(blank=True); bio=models.TextField(blank=True)
    status=models.CharField(max_length=20,choices=STATUS,default="pending")
    reviewed_at=models.DateTimeField(null=True,blank=True); reviewed_by=models.ForeignKey(settings.AUTH_USER_MODEL,null=True,blank=True,related_name="reviewed_applications",on_delete=models.SET_NULL)
    created_at=models.DateTimeField(auto_now_add=True)
