from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ('portfolio', '0001_initial'),
    ]

    operations = [
        migrations.RemoveField(
            model_name='holding',
            name='stock',
        ),
        migrations.AlterField(
            model_name='holding',
            name='product_type',
            field=models.CharField(
                choices=[('mutual_fund', 'Mutual Fund'), ('insurance', 'Insurance'), ('sip', 'SIP')],
                max_length=20,
            ),
        ),
    ]
