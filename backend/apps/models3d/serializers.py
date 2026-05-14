from rest_framework import serializers

from apps.models3d.models import Model3D, Model3DFolder, Model3DVersion


class Model3DFolderSerializer(serializers.ModelSerializer):
    class Meta:
        model = Model3DFolder
        fields = ["id", "name", "parent", "department", "created_at"]


class Model3DSerializer(serializers.ModelSerializer):
    versions_count = serializers.IntegerField(read_only=True)
    folder_name = serializers.SerializerMethodField()

    class Meta:
        model = Model3D
        fields = [
            "id",
            "name",
            "department",
            "folder",
            "folder_name",
            "owner_user",
            "status",
            "versions_count",
            "file_updated_at",
            "created_at",
            "updated_at",
        ]

    def get_folder_name(self, obj: Model3D):
        return getattr(obj.folder, "name", None) if getattr(obj, "folder_id", None) else None


class Model3DVersionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Model3DVersion
        fields = [
            "id",
            "model3d",
            "version",
            "file_name",
            "mime_type",
            "size",
            "checksum",
            "created_by",
            "created_at",
        ]


class Model3DUploadSerializer(serializers.Serializer):
    file = serializers.FileField()
    file_name = serializers.CharField(required=False, allow_blank=True)
    mime_type = serializers.CharField(required=False, allow_blank=True)

