from rest_framework import serializers
from .models import Portfolio, Holding


class HoldingSerializer(serializers.ModelSerializer):
    current_value = serializers.ReadOnlyField()
    profit_loss = serializers.ReadOnlyField()
    profit_loss_percent = serializers.ReadOnlyField()
    product_name = serializers.SerializerMethodField()

    class Meta:
        model = Holding
        fields = [
            'id', 'product_type', 'mutual_fund', 'insurance',
            'units', 'invested_amount', 'purchase_date', 'notes',
            'current_value', 'profit_loss', 'profit_loss_percent', 'product_name',
        ]

    def get_product_name(self, obj):
        if obj.mutual_fund:
            return obj.mutual_fund.name
        if obj.insurance:
            return obj.insurance.name
        return 'Unknown'

    def validate(self, attrs):
        product_type = attrs.get('product_type')
        mutual_fund = attrs.get('mutual_fund')
        insurance = attrs.get('insurance')
        invested_amount = attrs.get('invested_amount')
        units = attrs.get('units', 0)

        if invested_amount is None or invested_amount <= 0:
            raise serializers.ValidationError({'invested_amount': 'Amount must be greater than 0.'})
        if units < 0:
            raise serializers.ValidationError({'units': 'Units cannot be negative.'})

        if product_type in ('mutual_fund', 'sip') and not mutual_fund:
            raise serializers.ValidationError({'mutual_fund': 'Please select a mutual fund.'})
        if product_type == 'insurance' and not insurance:
            raise serializers.ValidationError({'insurance': 'Please select an insurance product.'})

        return attrs


class PortfolioSerializer(serializers.ModelSerializer):
    holdings = HoldingSerializer(many=True, read_only=True)
    total_invested = serializers.ReadOnlyField()
    total_current_value = serializers.ReadOnlyField()
    total_profit_loss = serializers.ReadOnlyField()

    class Meta:
        model = Portfolio
        fields = [
            'id', 'created_at', 'holdings',
            'total_invested', 'total_current_value', 'total_profit_loss',
        ]
