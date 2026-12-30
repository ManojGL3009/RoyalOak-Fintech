import re
from rest_framework import serializers
from .models import User, KYCDocument


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'phone', 'password', 'customer_type']

    def validate_email(self, value):
        if value and User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'phone', 'customer_type',
            'risk_profile', 'is_kyc_verified', 'is_staff',
        ]
        read_only_fields = ['is_kyc_verified', 'is_staff', 'risk_profile']


class KYCSerializer(serializers.ModelSerializer):
    class Meta:
        model = KYCDocument
        fields = ['pan_number', 'aadhaar_number', 'pan_image', 'aadhaar_image', 'status', 'submitted_at']
        read_only_fields = ['status', 'submitted_at']

    def validate_pan_number(self, value):
        pan = value.strip().upper()
        if not re.match(r'^[A-Z]{5}[0-9]{4}[A-Z]$', pan):
            raise serializers.ValidationError('Enter a valid 10-character PAN (e.g. ABCDE1234F).')
        return pan

    def validate_aadhaar_number(self, value):
        aadhaar = value.strip()
        if not re.match(r'^\d{12}$', aadhaar):
            raise serializers.ValidationError('Enter a valid 12-digit Aadhaar number.')
        return aadhaar

    def _validate_image(self, image):
        max_size = 5 * 1024 * 1024  # 5 MB
        if image.size > max_size:
            raise serializers.ValidationError('File size must be under 5 MB.')
        return image

    def validate_pan_image(self, value):
        return self._validate_image(value)

    def validate_aadhaar_image(self, value):
        return self._validate_image(value)
