from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User, DatasetRecord, DisseminationLog


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token['username'] = user.username
        token['role'] = user.role
        token['department'] = user.department
        return token

    def validate(self, attrs):
        data = super().validate(attrs)
        data['user'] = {
            'id': self.user.id,
            'username': self.user.username,
            'email': self.user.email,
            'role': self.user.role,
            'department': self.user.department,
        }
        return data


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'department', 'is_active']


class DatasetRecordSerializer(serializers.ModelSerializer):
    created_by_username = serializers.CharField(
        source='created_by.username', read_only=True
    )

    class Meta:
        model = DatasetRecord
        fields = [
            'id',
            'record_code',
            'title',
            'category',
            'source_node',
            'classification',
            'status',
            'payload_summary',
            'record_size_kb',
            'threat_score',
            'created_by',
            'created_by_username',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_by', 'created_at', 'updated_at']


class DisseminationLogSerializer(serializers.ModelSerializer):
    dataset_code = serializers.CharField(source='dataset.record_code', read_only=True)
    dataset_title = serializers.CharField(source='dataset.title', read_only=True)
    disseminated_by_username = serializers.CharField(
        source='disseminated_by.username', read_only=True
    )

    class Meta:
        model = DisseminationLog
        fields = [
            'id',
            'dataset',
            'dataset_code',
            'dataset_title',
            'disseminated_by',
            'disseminated_by_username',
            'target_unit',
            'channel',
            'export_format',
            'notes',
            'disseminated_at',
        ]
        read_only_fields = ['id', 'disseminated_by', 'disseminated_at']
