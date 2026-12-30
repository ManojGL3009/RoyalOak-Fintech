from rest_framework import serializers
from .models import MutualFund, SIP, InsuranceProduct


class SIPSerializer(serializers.ModelSerializer):
    class Meta:
        model = SIP
        fields = '__all__'


class MutualFundSerializer(serializers.ModelSerializer):
    sips = SIPSerializer(many=True, read_only=True)

    class Meta:
        model = MutualFund
        fields = '__all__'


class InsuranceSerializer(serializers.ModelSerializer):
    class Meta:
        model = InsuranceProduct
        fields = '__all__'
