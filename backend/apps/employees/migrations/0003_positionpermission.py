from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("employees", "0002_personal_uid"),
    ]

    operations = [
        migrations.CreateModel(
            name="PositionPermission",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("position_name", models.CharField(max_length=255, unique=True)),
                ("can_edit_employee_info", models.BooleanField(default=False)),
                ("can_add_employees", models.BooleanField(default=False)),
                ("can_delete_entities", models.BooleanField(default=False)),
                ("updated_at", models.DateTimeField(auto_now=True)),
            ],
        ),
    ]

