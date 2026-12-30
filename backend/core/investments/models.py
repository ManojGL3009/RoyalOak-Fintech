from django.db import models


class MutualFund(models.Model):
    RISK_CHOICES = [('low', 'Low'), ('medium', 'Medium'), ('high', 'High')]
    CATEGORY_CHOICES = [('equity', 'Equity'), ('debt', 'Debt'), ('hybrid', 'Hybrid')]

    name = models.CharField(max_length=200)
    fund_house = models.CharField(max_length=100)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES)
    risk_level = models.CharField(max_length=10, choices=RISK_CHOICES)
    nav = models.DecimalField(max_digits=10, decimal_places=2)
    returns_1yr = models.FloatField(help_text="Return % in 1 year")
    returns_3yr = models.FloatField(help_text="Return % in 3 years")
    returns_5yr = models.FloatField(help_text="Return % in 5 years")
    minimum_investment = models.DecimalField(max_digits=10, decimal_places=2, default=500)
    is_active = models.BooleanField(default=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name


class SIP(models.Model):
    FREQUENCY_CHOICES = [('weekly', 'Weekly'), ('monthly', 'Monthly'), ('quarterly', 'Quarterly')]

    fund = models.ForeignKey(MutualFund, on_delete=models.CASCADE, related_name='sips')
    minimum_amount = models.DecimalField(max_digits=10, decimal_places=2)
    frequency = models.CharField(max_length=20, choices=FREQUENCY_CHOICES, default='monthly')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"SIP - {self.fund.name} ({self.frequency})"


class InsuranceProduct(models.Model):
    TYPE_CHOICES = [
        ('term', 'Term Life'),
        ('health', 'Health'),
        ('ulip', 'ULIP'),
        ('endowment', 'Endowment'),
    ]

    name = models.CharField(max_length=200)
    provider = models.CharField(max_length=100)
    type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    minimum_premium = models.DecimalField(max_digits=10, decimal_places=2)
    coverage_amount = models.DecimalField(max_digits=15, decimal_places=2)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} - {self.provider}"
