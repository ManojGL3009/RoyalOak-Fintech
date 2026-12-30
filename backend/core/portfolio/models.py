from django.db import models
from users.models import User
from investments.models import MutualFund, InsuranceProduct


class Portfolio(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='portfolio')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Portfolio - {self.user.username}"

    @property
    def total_invested(self):
        return float(sum(h.invested_amount for h in self.holdings.all()))

    @property
    def total_current_value(self):
        return float(sum(h.current_value for h in self.holdings.all()))

    @property
    def total_profit_loss(self):
        return self.total_current_value - self.total_invested


class Holding(models.Model):
    PRODUCT_TYPES = [
        ('mutual_fund', 'Mutual Fund'),
        ('insurance', 'Insurance'),
        ('sip', 'SIP'),
    ]

    portfolio = models.ForeignKey(Portfolio, on_delete=models.CASCADE, related_name='holdings')
    product_type = models.CharField(max_length=20, choices=PRODUCT_TYPES)

    mutual_fund = models.ForeignKey(
        MutualFund, on_delete=models.SET_NULL, null=True, blank=True
    )
    insurance = models.ForeignKey(
        InsuranceProduct, on_delete=models.SET_NULL, null=True, blank=True
    )

    units = models.FloatField(default=0)
    invested_amount = models.DecimalField(max_digits=12, decimal_places=2)
    purchase_date = models.DateField()
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.product_type} - {self.portfolio.user.username}"

    @property
    def current_value(self):
        if self.product_type in ('mutual_fund', 'sip') and self.mutual_fund and self.units > 0:
            return round(self.units * float(self.mutual_fund.nav), 2)
        return float(self.invested_amount)

    @property
    def profit_loss(self):
        return round(self.current_value - float(self.invested_amount), 2)

    @property
    def profit_loss_percent(self):
        invested = float(self.invested_amount)
        if invested == 0:
            return 0
        return round((self.profit_loss / invested) * 100, 2)
