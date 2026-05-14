from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = []

    operations = [
        migrations.CreateModel(
            name="Material",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("sku", models.CharField(max_length=64, unique=True)),
                ("name", models.CharField(max_length=255)),
                ("unit", models.CharField(default="шт", max_length=32)),
                ("min_stock", models.DecimalField(decimal_places=3, default=0, max_digits=18)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
        ),
        migrations.CreateModel(
            name="StockItem",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("warehouse", models.CharField(max_length=128)),
                ("on_hand", models.DecimalField(decimal_places=3, default=0, max_digits=18)),
                ("reserved", models.DecimalField(decimal_places=3, default=0, max_digits=18)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "material",
                    models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, related_name="stock", to="materials.material"),
                ),
            ],
            options={
                "unique_together": {("material", "warehouse")},
            },
        ),
        migrations.CreateModel(
            name="MaterialMovement",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("warehouse", models.CharField(max_length=128)),
                ("qty", models.DecimalField(decimal_places=3, max_digits=18)),
                ("type", models.CharField(choices=[("in", "Приход"), ("out", "Расход"), ("adjust", "Корректировка")], max_length=16)),
                ("occurred_at", models.DateTimeField()),
                ("doc_id", models.BigIntegerField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("material", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="materials.material")),
            ],
        ),
    ]

