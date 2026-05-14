from django.db import migrations


def seed_departments(apps, schema_editor):
    Department = apps.get_model("org", "Department")
    names = [
        "Юриспруденция",
        "Бухгалтерия",
        "Конструкторский отдел",
        "Цех",
        "Руководитель",
    ]
    for name in names:
        Department.objects.get_or_create(name=name, parent=None)


class Migration(migrations.Migration):
    dependencies = [
        ("org", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(seed_departments, migrations.RunPython.noop),
    ]

