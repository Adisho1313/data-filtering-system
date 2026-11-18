from django.db import models
from django.contrib.auth.models import AbstractUser


class User(AbstractUser):
    class Role(models.TextChoices):
        ADMIN = 'ADMIN', 'System Administrator'
        ANALYST = 'ANALYST', 'Security & Data Analyst'
        RECIPIENT = 'RECIPIENT', 'Dissemination Recipient'

    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.RECIPIENT,
        db_index=True,
    )
    department = models.CharField(max_length=100, default='Cyber Intelligence Division')

    def __str__(self):
        return f"{self.username} ({self.role})"


class DatasetRecord(models.Model):
    class Classification(models.TextChoices):
        PUBLIC = 'PUBLIC', 'Public / Unclassified'
        INTERNAL = 'INTERNAL', 'Internal Restricted'
        CONFIDENTIAL = 'CONFIDENTIAL', 'Confidential'
        TOP_SECRET = 'TOP_SECRET', 'Top Secret'

    class Status(models.TextChoices):
        RAW = 'RAW', 'Raw Ingested'
        FILTERED = 'FILTERED', 'Filtered & Verified'
        DISSEMINATED = 'DISSEMINATED', 'Disseminated'
        FLAGGED = 'FLAGGED', 'Anomaly Flagged'

    record_code = models.CharField(max_length=32, unique=True, db_index=True)
    title = models.CharField(max_length=255, db_index=True)
    category = models.CharField(max_length=100, db_index=True)
    source_node = models.CharField(max_length=120, db_index=True)
    classification = models.CharField(
        max_length=20,
        choices=Classification.choices,
        default=Classification.INTERNAL,
        db_index=True,
    )
    status = models.CharField(
        max_length=20,
        choices=Status.choices,
        default=Status.RAW,
        db_index=True,
    )
    payload_summary = models.TextField()
    record_size_kb = models.FloatField(default=0.0)
    threat_score = models.IntegerField(default=0, db_index=True)
    created_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name='created_records'
    )
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['classification', 'status']),
            models.Index(fields=['category', 'created_at']),
        ]

    def __str__(self):
        return f"{self.record_code} - {self.title}"


class DisseminationLog(models.Model):
    dataset = models.ForeignKey(
        DatasetRecord, on_delete=models.CASCADE, related_name='disseminations'
    )
    disseminated_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, related_name='disseminated_items'
    )
    target_unit = models.CharField(max_length=150)
    channel = models.CharField(max_length=50, default='SECURE_API_STREAM')
    export_format = models.CharField(max_length=20, default='JSON')
    notes = models.TextField(blank=True)
    disseminated_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-disseminated_at']

    def __str__(self):
        return f"{self.dataset.record_code} -> {self.target_unit}"
