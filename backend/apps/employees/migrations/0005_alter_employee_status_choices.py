from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("employees", "0004_positionpermission_capabilities"),
    ]

    operations = [
        migrations.AlterField(
            model_name="employee",
            name="status",
            field=models.CharField(
                choices=[
                    ("active", "Активен"),
                    ("on_vacation", "В отпуске"),
                    ("on_sick_leave", "Больничный"),
                    ("terminated", "Уволен"),
                ],
                default="active",
                max_length=32,
            ),
        ),
    ]

