from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import MutualFund, InsuranceProduct
from .serializers import MutualFundSerializer, InsuranceSerializer


class MutualFundListView(generics.ListAPIView):
    serializer_class = MutualFundSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = MutualFund.objects.filter(is_active=True).prefetch_related('sips')
        risk = self.request.query_params.get('risk')
        category = self.request.query_params.get('category')
        if risk:
            queryset = queryset.filter(risk_level=risk)
        if category:
            queryset = queryset.filter(category=category)
        return queryset


class MutualFundDetailView(generics.RetrieveAPIView):
    serializer_class = MutualFundSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = MutualFund.objects.filter(is_active=True).prefetch_related('sips')


class InsuranceListView(generics.ListAPIView):
    serializer_class = InsuranceSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        queryset = InsuranceProduct.objects.filter(is_active=True)
        type_ = self.request.query_params.get('type')
        if type_:
            queryset = queryset.filter(type=type_)
        return queryset


class RecommendedFundsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        risk_profile = request.user.risk_profile

        risk_map = {
            'conservative': 'low',
            'moderate': 'medium',
            'aggressive': 'high',
        }

        if not risk_profile:
            return Response({'error': 'Please complete the risk quiz first.'}, status=400)

        fund_risk = risk_map.get(risk_profile, 'medium')
        funds = MutualFund.objects.filter(risk_level=fund_risk, is_active=True).prefetch_related('sips')[:5]
        serializer = MutualFundSerializer(funds, many=True)
        return Response(serializer.data)
