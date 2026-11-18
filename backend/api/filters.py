import django_filters
from .models import DatasetRecord


class DatasetRecordFilter(django_filters.FilterSet):
    min_threat = django_filters.NumberFilter(field_name='threat_score', lookup_expr='gte')
    max_threat = django_filters.NumberFilter(field_name='threat_score', lookup_expr='lte')
    created_after = django_filters.DateTimeFilter(field_name='created_at', lookup_expr='gte')
    created_before = django_filters.DateTimeFilter(field_name='created_at', lookup_expr='lte')

    class Meta:
        model = DatasetRecord
        fields = ['classification', 'status', 'category', 'source_node']
