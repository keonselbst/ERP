from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("employees", "0001_initial"),
    ]

    operations = [
        migrations.AddField(
            model_name="employee",
            name="personal_uid",
            field=models.UUIDField(blank=True, null=True, unique=True, default=None),
        ),
    ]

