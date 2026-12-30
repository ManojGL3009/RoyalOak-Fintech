from django.urls import path
from .views import (
    MutualFundListView,
    MutualFundDetailView,
    InsuranceListView,
    RecommendedFundsView,
)

urlpatterns = [
    path('mutual-funds/', MutualFundListView.as_view(), name='mutual-funds'),
    path('mutual-funds/<int:pk>/', MutualFundDetailView.as_view(), name='mutual-fund-detail'),
    path('insurance/', InsuranceListView.as_view(), name='insurance'),
    path('recommended/', RecommendedFundsView.as_view(), name='recommended'),
]
