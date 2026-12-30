from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from notifications.utils import send_notification
from .models import User, KYCDocument


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('username', 'email', 'customer_type', 'risk_profile', 'is_kyc_verified', 'is_staff')
    list_filter = ('customer_type', 'risk_profile', 'is_kyc_verified', 'is_staff')
    fieldsets = BaseUserAdmin.fieldsets + (
        ('RoyalOak Details', {'fields': ('phone', 'customer_type', 'risk_profile', 'is_kyc_verified')}),
    )


@admin.action(description='Approve selected KYC documents')
def approve_kyc(modeladmin, request, queryset):
    for kyc in queryset.select_related('user'):
        kyc.status = 'verified'
        kyc.save(update_fields=['status'])
        kyc.user.is_kyc_verified = True
        kyc.user.save(update_fields=['is_kyc_verified'])
        send_notification(
            kyc.user,
            'KYC Approved',
            'Your KYC documents have been verified.',
            type='kyc',
        )


@admin.action(description='Reject selected KYC documents')
def reject_kyc(modeladmin, request, queryset):
    for kyc in queryset.select_related('user'):
        kyc.status = 'rejected'
        kyc.save(update_fields=['status'])
        kyc.user.is_kyc_verified = False
        kyc.user.save(update_fields=['is_kyc_verified'])
        send_notification(
            kyc.user,
            'KYC Rejected',
            'Your KYC submission was rejected. Please re-submit clear documents.',
            type='kyc',
        )


@admin.register(KYCDocument)
class KYCDocumentAdmin(admin.ModelAdmin):
    list_display = ('user', 'pan_number', 'status', 'submitted_at')
    list_filter = ('status',)
    search_fields = ('user__username', 'user__email', 'pan_number')
    actions = [approve_kyc, reject_kyc]
