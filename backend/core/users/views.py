from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from notifications.utils import send_notification
from .models import KYCDocument
from .serializers import RegisterSerializer, UserProfileSerializer, KYCSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


class KYCSubmitView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        kyc = getattr(request.user, 'kyc', None)
        if not kyc:
            return Response({'status': 'not_submitted'})
        return Response(KYCSerializer(kyc, context={'request': request}).data)

    def post(self, request):
        existing_kyc = getattr(request.user, 'kyc', None)
        if existing_kyc and existing_kyc.status != 'rejected':
            return Response(
                {'error': f'KYC already submitted (status: {existing_kyc.status}).'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = KYCSerializer(existing_kyc, data=request.data)
        if serializer.is_valid():
            kyc = serializer.save(user=request.user, status='pending')
            request.user.is_kyc_verified = False
            request.user.save(update_fields=['is_kyc_verified'])
            send_notification(
                request.user,
                'KYC Submitted',
                'Your KYC documents have been received and are pending review.',
                type='kyc',
            )
            return Response(
                {
                    'message': 'KYC submitted successfully.',
                    'kyc': KYCSerializer(kyc, context={'request': request}).data,
                },
                status=status.HTTP_201_CREATED if not existing_kyc else status.HTTP_200_OK,
            )
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class RiskQuizView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        answers = request.data.get('answers', [])
        if (
            not isinstance(answers, list)
            or len(answers) != 5
            or not all(isinstance(a, int) and not isinstance(a, bool) and a in (1, 2, 3) for a in answers)
        ):
            return Response(
                {'error': 'Please answer all 5 questions with valid options.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        score = sum(answers)

        if score <= 7:
            profile = 'conservative'
        elif score <= 12:
            profile = 'moderate'
        else:
            profile = 'aggressive'

        request.user.risk_profile = profile
        request.user.save(update_fields=['risk_profile'])

        return Response({
            'risk_profile': profile,
            'message': f'Your investment profile is {profile.capitalize()}.',
        })
