import random
from django.core.management.base import BaseCommand
from api.models import User, DatasetRecord, DisseminationLog


class Command(BaseCommand):
    help = 'Seeds initial RBAC users and realistic large-scale dataset records for INSA DFDS'

    def handle(self, *args, **options):
        admin_user, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@insa.gov.et',
                'role': User.Role.ADMIN,
                'department': 'National Cyber Security Directorate',
                'is_staff': True,
                'is_superuser': True,
            },
        )
        if created:
            admin_user.set_password('Insa@2026!')
            admin_user.save()

        analyst_user, created = User.objects.get_or_create(
            username='analyst',
            defaults={
                'email': 'analyst@insa.gov.et',
                'role': User.Role.ANALYST,
                'department': 'Threat Intelligence & Filtering Unit',
            },
        )
        if created:
            analyst_user.set_password('Analyst@2026!')
            analyst_user.save()

        recipient_user, created = User.objects.get_or_create(
            username='recipient',
            defaults={
                'email': 'recipient@insa.gov.et',
                'role': User.Role.RECIPIENT,
                'department': 'Inter-Agency Dissemination Desk',
            },
        )
        if created:
            recipient_user.set_password('Recipient@2026!')
            recipient_user.save()

        if DatasetRecord.objects.count() == 0:
            categories = [
                'Network Telemetry',
                'Threat Intelligence',
                'DNS Anomaly Feed',
                'Endpoint Audit Logs',
                'Critical Infrastructure',
                'Malware Signatures',
            ]
            sources = [
                'AA-CORE-GW-01',
                'ETH-IXP-SENSOR-04',
                'FIN-SECTOR-SOC',
                'TELECOM-BACKBONE-N2',
                'GOV-CLOUD-PROBE-09',
            ]
            classifications = ['PUBLIC', 'INTERNAL', 'CONFIDENTIAL', 'TOP_SECRET']
            statuses = ['RAW', 'FILTERED', 'DISSEMINATED', 'FLAGGED']

            records = []
            for i in range(1, 65):
                cat = random.choice(categories)
                cls = classifications[i % len(classifications)]
                st = statuses[i % len(statuses)]
                score = random.randint(12, 98)
                records.append(
                    DatasetRecord(
                        record_code=f'INSA-DS-{2026000 + i}',
                        title=f'{cat} Stream Batch #{i:03d}',
                        category=cat,
                        source_node=random.choice(sources),
                        classification=cls,
                        status=st,
                        payload_summary=(
                            f'Aggregated packet & behavioral indicators from {cat.lower()} pipeline. '
                            f'Validated schema v2.4 with automated deduplication.'
                        ),
                        record_size_kb=round(random.uniform(140.5, 9850.0), 2),
                        threat_score=score,
                        created_by=admin_user if i % 2 == 0 else analyst_user,
                    )
                )
            DatasetRecord.objects.bulk_create(records)

            disseminated_samples = DatasetRecord.objects.filter(status='DISSEMINATED')[:8]
            for idx, ds in enumerate(disseminated_samples):
                DisseminationLog.objects.create(
                    dataset=ds,
                    disseminated_by=analyst_user,
                    target_unit=f'Sectoral SOC Unit #{idx + 1}',
                    channel='ENCRYPTED_REST_FEED',
                    export_format='JSON' if idx % 2 == 0 else 'CSV',
                    notes='Cleared after automated RBAC & classification verification.',
                )

        self.stdout.write(
            self.style.SUCCESS(
                'Successfully seeded INSA DFDS users (admin / analyst / recipient) and 64 dataset records!'
            )
        )
