from decimal import Decimal
from django.core.management.base import BaseCommand
from investments.models import MutualFund, SIP, InsuranceProduct


SAMPLE_FUNDS = [
    {
        'name': 'RoyalOak Nifty 50 Index Fund',
        'fund_house': 'RoyalOak AMC',
        'category': 'equity',
        'risk_level': 'high',
        'nav': Decimal('142.35'),
        'returns_1yr': 18.4,
        'returns_3yr': 14.9,
        'returns_5yr': 15.6,
        'minimum_investment': Decimal('500.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'RoyalOak Bluechip Large Cap Fund',
        'fund_house': 'RoyalOak AMC',
        'category': 'equity',
        'risk_level': 'high',
        'nav': Decimal('86.20'),
        'returns_1yr': 21.2,
        'returns_3yr': 16.3,
        'returns_5yr': 14.8,
        'minimum_investment': Decimal('1000.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'Axis Midcap Opportunities Fund',
        'fund_house': 'Axis Mutual Fund',
        'category': 'equity',
        'risk_level': 'high',
        'nav': Decimal('114.80'),
        'returns_1yr': 28.5,
        'returns_3yr': 20.1,
        'returns_5yr': 19.4,
        'minimum_investment': Decimal('1000.00'),
        'sip': {'minimum_amount': Decimal('1000.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'HDFC Small Cap Growth Fund',
        'fund_house': 'HDFC Mutual Fund',
        'category': 'equity',
        'risk_level': 'high',
        'nav': Decimal('129.60'),
        'returns_1yr': 32.1,
        'returns_3yr': 23.4,
        'returns_5yr': 21.7,
        'minimum_investment': Decimal('1000.00'),
        'sip': {'minimum_amount': Decimal('1000.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'ICICI Prudential Balanced Advantage',
        'fund_house': 'ICICI Prudential',
        'category': 'hybrid',
        'risk_level': 'medium',
        'nav': Decimal('68.45'),
        'returns_1yr': 14.6,
        'returns_3yr': 12.1,
        'returns_5yr': 12.8,
        'minimum_investment': Decimal('1000.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'SBI Equity Hybrid Fund',
        'fund_house': 'SBI Mutual Fund',
        'category': 'hybrid',
        'risk_level': 'medium',
        'nav': Decimal('256.90'),
        'returns_1yr': 15.8,
        'returns_3yr': 13.0,
        'returns_5yr': 13.5,
        'minimum_investment': Decimal('500.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'Mirae Asset Aggressive Hybrid Fund',
        'fund_house': 'Mirae Asset',
        'category': 'hybrid',
        'risk_level': 'medium',
        'nav': Decimal('34.75'),
        'returns_1yr': 16.9,
        'returns_3yr': 13.7,
        'returns_5yr': 14.1,
        'minimum_investment': Decimal('500.00'),
        'sip': {'minimum_amount': Decimal('1500.00'), 'frequency': 'quarterly'},
    },
    {
        'name': 'Kotak Short Term Debt Fund',
        'fund_house': 'Kotak Mutual Fund',
        'category': 'debt',
        'risk_level': 'low',
        'nav': Decimal('49.15'),
        'returns_1yr': 7.4,
        'returns_3yr': 6.8,
        'returns_5yr': 7.1,
        'minimum_investment': Decimal('1000.00'),
        'sip': {'minimum_amount': Decimal('1000.00'), 'frequency': 'monthly'},
    },
    {
        'name': 'HDFC Corporate Bond Fund',
        'fund_house': 'HDFC Mutual Fund',
        'category': 'debt',
        'risk_level': 'low',
        'nav': Decimal('31.40'),
        'returns_1yr': 7.8,
        'returns_3yr': 7.2,
        'returns_5yr': 7.6,
        'minimum_investment': Decimal('500.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'weekly'},
    },
    {
        'name': 'SBI Liquid Safe Fund',
        'fund_house': 'SBI Mutual Fund',
        'category': 'debt',
        'risk_level': 'low',
        'nav': Decimal('3842.50'),
        'returns_1yr': 6.9,
        'returns_3yr': 6.3,
        'returns_5yr': 5.9,
        'minimum_investment': Decimal('500.00'),
        'sip': {'minimum_amount': Decimal('500.00'), 'frequency': 'monthly'},
    },
]

SAMPLE_INSURANCE = [
    {
        'name': 'RoyalOak Shield Term Plan',
        'provider': 'HDFC Life',
        'type': 'term',
        'minimum_premium': Decimal('8500.00'),
        'coverage_amount': Decimal('10000000.00'),
        'description': 'Pure term life protection with ₹1 Crore cover and flexible payout options.',
    },
    {
        'name': 'Family Care Health Plus',
        'provider': 'Star Health',
        'type': 'health',
        'minimum_premium': Decimal('12000.00'),
        'coverage_amount': Decimal('1000000.00'),
        'description': 'Cashless hospitalization cover for individuals and families across network hospitals.',
    },
    {
        'name': 'Wealth Grow ULIP Plan',
        'provider': 'ICICI Prudential Life',
        'type': 'ulip',
        'minimum_premium': Decimal('24000.00'),
        'coverage_amount': Decimal('2500000.00'),
        'description': 'Combines life insurance cover with market-linked mutual fund investment options.',
    },
    {
        'name': 'Secure Future Endowment',
        'provider': 'LIC of India',
        'type': 'endowment',
        'minimum_premium': Decimal('15000.00'),
        'coverage_amount': Decimal('1500000.00'),
        'description': 'Guaranteed savings plus life cover for long-term family goals.',
    },
]


class Command(BaseCommand):
    help = 'Insert 10 sample mutual funds, 10 linked SIPs, and 4 sample insurance products (demo data).'

    def handle(self, *args, **options):
        funds_created = 0
        sips_created = 0
        insurance_created = 0

        for item in SAMPLE_FUNDS:
            sip_data = item['sip']
            fund_defaults = {k: v for k, v in item.items() if k != 'sip'}
            fund, created = MutualFund.objects.get_or_create(
                name=fund_defaults['name'],
                defaults=fund_defaults,
            )
            if created:
                funds_created += 1

            _, sip_created = SIP.objects.get_or_create(
                fund=fund,
                frequency=sip_data['frequency'],
                defaults={'minimum_amount': sip_data['minimum_amount'], 'is_active': True},
            )
            if sip_created:
                sips_created += 1

        for ins in SAMPLE_INSURANCE:
            _, created = InsuranceProduct.objects.get_or_create(
                name=ins['name'],
                defaults=ins,
            )
            if created:
                insurance_created += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Done! Added {funds_created} mutual funds, {sips_created} SIPs, '
                f'and {insurance_created} insurance products (demo/sample data).'
            )
        )
