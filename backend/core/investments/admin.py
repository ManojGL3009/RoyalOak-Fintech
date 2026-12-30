from django.contrib import admin
from .models import MutualFund, SIP, InsuranceProduct


@admin.register(MutualFund)
class MutualFundAdmin(admin.ModelAdmin):
    list_display = (
        'name', 'fund_house', 'category', 'risk_level',
        'nav', 'returns_1yr', 'returns_3yr', 'returns_5yr',
        'minimum_investment', 'is_active', 'updated_at',
    )
    list_filter = ('category', 'risk_level', 'is_active', 'fund_house')
    search_fields = ('name', 'fund_house')
    list_editable = ('nav', 'is_active')


@admin.register(SIP)
class SIPAdmin(admin.ModelAdmin):
    list_display = ('fund', 'frequency', 'minimum_amount', 'is_active')
    list_filter = ('frequency', 'is_active')
    search_fields = ('fund__name', 'fund__fund_house')
    list_editable = ('minimum_amount', 'is_active')


@admin.register(InsuranceProduct)
class InsuranceProductAdmin(admin.ModelAdmin):
    list_display = ('name', 'provider', 'type', 'minimum_premium', 'coverage_amount', 'is_active')
    list_filter = ('type', 'is_active', 'provider')
    search_fields = ('name', 'provider')
    list_editable = ('minimum_premium', 'is_active')
