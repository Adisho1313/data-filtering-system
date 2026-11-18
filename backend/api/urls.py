from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    CustomTokenObtainPairView,
    current_user_profile,
    DatasetRecordViewSet,
    DisseminationLogViewSet,
)

router = DefaultRouter()
router.register(r'datasets', DatasetRecordViewSet, basename='dataset')
router.register(r'dissemination-logs', DisseminationLogViewSet, basename='dissemination-log')

urlpatterns = [
    path('auth/login/', CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/me/', current_user_profile, name='current_user_profile'),
    path('', include(router.urls)),
]
