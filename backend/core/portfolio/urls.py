from django.urls import path
from .views import PortfolioView, AddHoldingView, RemoveHoldingView, PortfolioSummaryView

urlpatterns = [
    path('', PortfolioView.as_view(), name='portfolio'),
    path('add/', AddHoldingView.as_view(), name='add-holding'),
    path('remove/<int:holding_id>/', RemoveHoldingView.as_view(), name='remove-holding'),
    path('summary/', PortfolioSummaryView.as_view(), name='portfolio-summary'),
]