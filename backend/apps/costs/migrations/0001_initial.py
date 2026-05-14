from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True

    dependencies = [
        ("employees", "0001_initial"),
        ("org", "0001_initial"),
    ]

    operations = [
        migrations.CreateModel(
            name="Expense",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("category", models.CharField(max_length=128)),
                ("amount", models.DecimalField(decimal_places=2, max_digits=18)),
                ("currency", models.CharField(choices=[("RUB", "RUB"), ("USD", "USD"), ("EUR", "EUR")], default="RUB", max_length=3)),
                ("occurred_at", models.DateTimeField()),
                ("description", models.TextField(blank=True, default="")),
                (
                    "status",
                    models.CharField(
                        choices=[
                            ("draft", "Черновик"),
                            ("in_review", "На согласовании"),
                            ("approved", "Утвержден"),
                            ("rejected", "Отклонен"),
                        ],
                        default="draft",
                        max_length=32,
                    ),
                ),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                ("updated_at", models.DateTimeField(auto_now=True)),
                (
                    "department",
                    models.ForeignKey(on_delete=django.db.models.deletion.PROTECT, to="org.department"),
                ),
                (
                    "employee",
                    models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.SET_NULL, to="employees.employee"),
                ),
            ],
            options={
                "indexes": [
                    models.Index(fields=["department", "occurred_at"], name="costs_expe_department_5f8c0e_idx"),
                    models.Index(fields=["status", "occurred_at"], name="costs_expe_status_29ca6b_idx"),
                ],
            },
        ),
    ]

