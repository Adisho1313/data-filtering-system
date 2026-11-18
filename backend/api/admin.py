from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User, DatasetRecord, DisseminationLog


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ('INSA RBAC Profile', {'fields': ('role', 'department')}),
    )
    list_display = ('username', 'email', 'role', 'department', 'is_staff')


@admin.register(DatasetRecord)
class DatasetRecordAdmin(admin.ModelAdmin):
    list_display = ('record_code', 'title', 'category', 'classification', 'status', 'threat_score', 'created_at')
    list_filter = ('classification', 'status', 'category')
    search_fields = ('record_code', 'title', 'source_node')


@admin.register(DisseminationLog)
class DisseminationLogAdmin(admin.ModelAdmin):
    list_display = ('dataset', 'target_unit', 'channel', 'export_format', 'disseminated_by', 'disseminated_at')
