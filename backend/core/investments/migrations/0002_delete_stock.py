from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ('investments', '0001_initial'),
        ('portfolio', '0002_remove_holding_stock_alter_holding_product_type'),
    ]

    operations = [
        migrations.DeleteModel(
            name='Stock',
        ),
    ]
