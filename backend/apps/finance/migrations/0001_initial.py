from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("org", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Budget",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("period_start", models.DateField()),
                ("period_end", models.DateField()),
                ("planned_amount", models.DecimalField(decimal_places=2, max_digits=18)),
                ("currency", models.CharField(choices=[("RUB", "RUB"), ("USD", "USD"), ("EUR", "EUR")], default="RUB", max_length=3)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                ("department", models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="org.department")),
            ],
            options={
                "indexes": [
                    models.Index(fields=["department", "period_start", "period_end"], name="finance_bud_department_4ef2ea_idx")
                ],
            },
        ),
        migrations.CreateModel(
            name="Payment",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("counterparty", models.CharField(max_length=255)),
                ("amount", models.DecimalField(decimal_places=2, max_digits=18)),
                ("currency", models.CharField(choices=[("RUB", "RUB"), ("USD", "USD"), ("EUR", "EUR")], default="RUB", max_length=3)),
                ("paid_at", models.DateTimeField(blank=True, null=True)),
                (
                    "status",
                    models.CharField(
                        choices=[("draft", "Черновик"), ("confirmed", "Подтвержден"), ("canceled", "Отменен")],
                        default="draft",
                        max_length=32,
                    ),
                ),
                ("related_doc_id", models.BigIntegerField(blank=True, null=True)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
        ),
    ]

