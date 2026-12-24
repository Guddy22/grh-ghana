from django.db import models
class ContactSubmission(models.Model):
 REQUESTS=[(x,x.title()) for x in ["brief","enquiry","apply","partnership"]]
 request_type=models.CharField(max_length=20,choices=REQUESTS); name=models.CharField(max_length=120)
 email=models.EmailField(); message=models.CharField(max_length=4000); created_at=models.DateTimeField(auto_now_add=True)
