from rest_framework import permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from notifications.utils import send_notification
from .models import Portfolio, Holding
from .serializers import PortfolioSerializer, HoldingSerializer


class PortfolioView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        portfolio, _ = Portfolio.objects.get_or_create(user=request.user)
        portfolio = Portfolio.objects.prefetch_related(
            'holdings__mutual_fund', 'holdings__insurance'
        ).get(pk=portfolio.pk)
        serializer = PortfolioSerializer(portfolio)
        return Response(serializer.data)


class AddHoldingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        portfolio, _ = Portfolio.objects.get_or_create(user=request.user)
        serializer = HoldingSerializer(data=request.data)
        if serializer.is_valid():
            holding = serializer.save(portfolio=portfolio)
            # Auto-calculate units from NAV if not provided for mutual fund / SIP
            if holding.product_type in ('mutual_fund', 'sip') and holding.mutual_fund and holding.units == 0:
                nav = float(holding.mutual_fund.nav)
                if nav > 0:
                    holding.units = round(float(holding.invested_amount) / nav, 4)
                    holding.save(update_fields=['units'])

            product_name = (
                holding.mutual_fund.name if holding.mutual_fund
                else holding.insurance.name if holding.insurance
                else holding.product_type
            )
            send_notification(
                request.user,
                'Investment Added',
                f'Added ₹{holding.invested_amount} in {product_name} to your portfolio.',
                type='investment',
            )
            return Response(HoldingSerializer(holding).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RemoveHoldingView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, holding_id):
        try:
            holding = Holding.objects.get(
                id=holding_id,
                portfolio__user=request.user,
            )
            holding.delete()
            return Response({'message': 'Holding removed.'}, status=status.HTTP_204_NO_CONTENT)
        except Holding.DoesNotExist:
            return Response({'error': 'Holding not found.'}, status=status.HTTP_404_NOT_FOUND)


class PortfolioSummaryView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        portfolio, _ = Portfolio.objects.get_or_create(user=request.user)
        holdings = list(portfolio.holdings.select_related('mutual_fund', 'insurance'))

        breakdown = {}
        total_invested = 0.0
        total_current_value = 0.0

        for holding in holdings:
            invested = float(holding.invested_amount)
            current = holding.current_value
            total_invested += invested
            total_current_value += current

            ptype = holding.product_type
            if ptype not in breakdown:
                breakdown[ptype] = {'invested': 0.0, 'current_value': 0.0, 'count': 0}
            breakdown[ptype]['invested'] = round(breakdown[ptype]['invested'] + invested, 2)
            breakdown[ptype]['current_value'] = round(breakdown[ptype]['current_value'] + current, 2)
            breakdown[ptype]['count'] += 1

        return Response({
            'total_invested': round(total_invested, 2),
            'total_current_value': round(total_current_value, 2),
            'total_profit_loss': round(total_current_value - total_invested, 2),
            'breakdown': breakdown,
            'holdings_count': len(holdings),
        })
