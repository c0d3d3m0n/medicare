from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient, APITestCase
from django.test import TestCase

User = get_user_model()


class UserModelTests(TestCase):
    def test_creating_patient_user_generates_profile(self):
        user = User.objects.create_user(
            username="patient1",
            email="patient@example.com",
            password="Passw0rd!23",
            role=User.Roles.PATIENT,
        )
        self.assertTrue(hasattr(user, "patient_profile"))
        self.assertIsNone(user.patient_profile.primary_doctor)

    def test_doctor_profile_defaults(self):
        user = User.objects.create_user(
            username="doctor1",
            email="doctor@example.com",
            password="Passw0rd!23",
            role=User.Roles.DOCTOR,
        )
        self.assertEqual(user.doctor_profile.consultation_duration, 30)


class AuthEndpointsTests(APITestCase):
    def setUp(self):
        self.register_url = reverse("auth-register")
        self.token_url = reverse("token_obtain_pair")
        self.me_url = reverse("auth-me")
        self.user = User.objects.create_user(
            username="tester",
            email="tester@example.com",
            password="Passw0rd!23",
            role=User.Roles.PATIENT,
        )

    def test_login_returns_jwt_and_user_payload(self):
        response = self.client.post(
            self.token_url,
            {"username": "tester", "password": "Passw0rd!23"},
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("user", response.data)
        self.assertEqual(response.data["user"]["username"], "tester")

    def test_me_endpoint_requires_authentication(self):
        response = self.client.get(self.me_url)
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

        token = self.client.post(
            self.token_url,
            {"username": "tester", "password": "Passw0rd!23"},
        ).data["access"]

        auth_client = APIClient()
        auth_client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")
        authed_response = auth_client.get(self.me_url)
        self.assertEqual(authed_response.status_code, status.HTTP_200_OK)
        self.assertEqual(authed_response.data["username"], "tester")
