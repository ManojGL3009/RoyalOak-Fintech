from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    phone = models.CharField(max_length=15, blank=True)
    is_kyc_verified = models.BooleanField(default=False)
    customer_type = models.CharField(
        max_length=20,
        choices=[('advisory', 'Advisory'), ('full_service', 'Full Service')],
        default='advisory'
    )
    risk_profile = models.CharField(
        max_length=20,
        choices=[
            ('conservative', 'Conservative'),
            ('moderate', 'Moderate'),
            ('aggressive', 'Aggressive')
        ],
        blank=True
    )

    def __str__(self):
        return self.email or self.username


class KYCDocument(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='kyc')
    pan_number = models.CharField(max_length=10)
    aadhaar_number = models.CharField(max_length=12)
    pan_image = models.ImageField(upload_to='kyc/pan/')
    aadhaar_image = models.ImageField(upload_to='kyc/aadhaar/')
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('verified', 'Verified'),
            ('rejected', 'Rejected')
        ],
        default='pending'
    )
    submitted_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"KYC - {self.user.email} - {self.status}"