from django.db import migrations


class Migration(migrations.Migration):
    dependencies = [
        ("org", "0002_seed_departments"),
    ]

    operations = [
        migrations.RemoveField(
            model_name="department",
            name="parent",
        ),
    ]

