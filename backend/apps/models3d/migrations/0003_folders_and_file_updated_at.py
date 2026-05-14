from __future__ import annotations

from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    dependencies = [
        ("org", "0002_seed_departments"),
        ("models3d", "0002_rename_models3d_m_model3d_1b524b_idx_models3d_mo_model3d_a515ca_idx"),
    ]

    operations = [
        migrations.CreateModel(
            name="Model3DFolder",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("name", models.CharField(max_length=255)),
                ("created_at", models.DateTimeField(auto_now_add=True)),
                (
                    "department",
                    models.ForeignKey(blank=True, null=True, on_delete=django.db.models.deletion.PROTECT, to="org.department"),
                ),
                (
                    "parent",
                    models.ForeignKey(
                        blank=True,
                        null=True,
                        on_delete=django.db.models.deletion.CASCADE,
                        related_name="children",
                        to="models3d.model3dfolder",
                    ),
                ),
            ],
            options={
                "unique_together": {("parent", "name")},
                "indexes": [models.Index(fields=["parent", "name"], name="models3d_mo_parent__3bd352_idx")],
            },
        ),
        migrations.AddField(
            model_name="model3d",
            name="file_updated_at",
            field=models.DateTimeField(blank=True, null=True),
        ),
        migrations.AddField(
            model_name="model3d",
            name="folder",
            field=models.ForeignKey(
                blank=True,
                null=True,
                on_delete=django.db.models.deletion.SET_NULL,
                related_name="models",
                to="models3d.model3dfolder",
            ),
        ),
    ]

