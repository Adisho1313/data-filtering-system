import csv
import json
from django.http import HttpResponse
from django.db.models import Count, Avg, Sum
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import User, DatasetRecord, DisseminationLog
from .serializers import (
    CustomTokenObtainPairSerializer,
    UserSerializer,
    DatasetRecordSerializer,
    DisseminationLogSerializer,
)
from .permissions import RBACDatasetPermission, IsAdminOrAnalyst
from .filters import DatasetRecordFilter


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def current_user_profile(request):
    serializer = UserSerializer(request.user)
    return Response(serializer.data)


class DatasetRecordViewSet(viewsets.ModelViewSet):
    serializer_class = DatasetRecordSerializer
    permission_classes = [RBACDatasetPermission]
    filterset_class = DatasetRecordFilter
    search_fields = ['record_code', 'title', 'category', 'source_node', 'payload_summary']
    ordering_fields = ['created_at', 'threat_score', 'record_size_kb', 'classification']

    def get_queryset(self):
        user = self.request.user
        qs = DatasetRecord.objects.select_related('created_by').all()

        # RBAC Data Scoping
        if user.role == 'ADMIN':
            return qs
        elif user.role == 'ANALYST':
            return qs.exclude(classification='TOP_SECRET')
        else:
            return qs.filter(
                status='DISSEMINATED',
                classification__in=['PUBLIC', 'INTERNAL'],
            )

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    @action(
        detail=True,
        methods=['post'],
        permission_classes=[IsAdminOrAnalyst],
        url_path='disseminate',
    )
    def disseminate(self, request, pk=None):
        dataset = self.get_object()
        target_unit = request.data.get('target_unit', 'National CERT Operations')
        channel = request.data.get('channel', 'SECURE_API_STREAM')
        export_format = request.data.get('export_format', 'JSON')
        notes = request.data.get('notes', '')

        dataset.status = DatasetRecord.Status.DISSEMINATED
        dataset.save(update_fields=['status', 'updated_at'])

        log = DisseminationLog.objects.create(
            dataset=dataset,
            disseminated_by=request.user,
            target_unit=target_unit,
            channel=channel,
            export_format=export_format,
            notes=notes,
        )
        return Response(
            {
                'message': f'Dataset {dataset.record_code} disseminated to {target_unit}.',
                'log': DisseminationLogSerializer(log).data,
            },
            status=status.HTTP_200_OK,
        )

    @action(detail=False, methods=['get'], url_path='export-filtered')
    def export_filtered(self, request):
        queryset = self.filter_queryset(self.get_queryset())
        fmt = request.query_params.get('export_format', 'csv').lower()

        if fmt == 'json':
            serializer = self.get_serializer(queryset, many=True)
            response = HttpResponse(
                json.dumps(serializer.data, indent=2),
                content_type='application/json',
            )
            response['Content-Disposition'] = 'attachment; filename="filtered_datasets.json"'
            return response

        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="filtered_datasets.csv"'
        writer = csv.writer(response)
        writer.writerow([
            'Record Code',
            'Title',
            'Category',
            'Source Node',
            'Classification',
            'Status',
            'Threat Score',
            'Size (KB)',
            'Created At',
        ])
        for item in queryset.iterator(chunk_size=500):
            writer.writerow([
                item.record_code,
                item.title,
                item.category,
                item.source_node,
                item.classification,
                item.status,
                item.threat_score,
                item.record_size_kb,
                item.created_at.isoformat(),
            ])
        return response

    @action(detail=False, methods=['get'], url_path='analytics')
    def analytics(self, request):
        qs = self.get_queryset()
        total_records = qs.count()
        total_volume_kb = qs.aggregate(total=Sum('record_size_kb'))['total'] or 0
        avg_threat = qs.aggregate(avg=Avg('threat_score'))['avg'] or 0

        by_classification = list(
            qs.values('classification').annotate(count=Count('id')).order_by('-count')
        )
        by_status = list(
            qs.values('status').annotate(count=Count('id')).order_by('-count')
        )
        by_category = list(
            qs.values('category').annotate(count=Count('id')).order_by('-count')[:6]
        )

        return Response({
            'total_records': total_records,
            'total_volume_mb': round(total_volume_kb / 1024, 2),
            'avg_threat_score': round(avg_threat, 1),
            'disseminated_count': qs.filter(status='DISSEMINATED').count(),
            'by_classification': by_classification,
            'by_status': by_status,
            'by_category': by_category,
        })


class DisseminationLogViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = DisseminationLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = DisseminationLog.objects.select_related('dataset', 'disseminated_by').all()
        if self.request.user.role == 'RECIPIENT':
            return qs.filter(dataset__classification__in=['PUBLIC', 'INTERNAL'])
        return qs
