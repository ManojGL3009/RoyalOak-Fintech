from .models import Notification

def send_notification(user, title, message, type='general'):
    """
    Call this from anywhere to create a notification for a user.
    Example:
        from notifications.utils import send_notification
        send_notification(user, 'KYC Approved', 'Your KYC has been verified!', 'kyc')
    """
    Notification.objects.create(
        user=user,
        title=title,
        message=message,
        type=type
    )