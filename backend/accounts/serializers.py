from django.contrib.auth import get_user_model
from django.utils.translation import gettext_lazy as _
from rest_framework import serializers

from .models import AdminProfile, DoctorProfile, LabTechnicianProfile, PatientProfile

User = get_user_model()


class PatientProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = PatientProfile
        fields = ["medical_history", "primary_doctor"]


class DoctorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorProfile
        fields = ["specialization", "bio", "consultation_duration"]


class LabTechnicianProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = LabTechnicianProfile
        fields = ["lab_name"]


class AdminProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminProfile
        fields = ["title"]


class UserSerializer(serializers.ModelSerializer):
    patient_profile = PatientProfileSerializer(read_only=True)
    doctor_profile = DoctorProfileSerializer(read_only=True)
    lab_profile = LabTechnicianProfileSerializer(read_only=True)
    admin_profile = AdminProfileSerializer(read_only=True)

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "role",
            "phone_number",
            "date_of_birth",
            "patient_profile",
            "doctor_profile",
            "lab_profile",
            "admin_profile",
        ]
        read_only_fields = ("role",)


class PatientSummarySerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "full_name", "email"]

    def get_full_name(self, obj):
        name = obj.get_full_name().strip()
        return name or obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8, style={"input_type": "password"})
    confirm_password = serializers.CharField(write_only=True, style={"input_type": "password"})

    class Meta:
        model = User
        fields = [
            "username",
            "email",
            "password",
            "confirm_password",
            "first_name",
            "last_name",
            "role",
            "phone_number",
            "date_of_birth",
        ]

    def validate(self, attrs):
        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({"confirm_password": _("Passwords do not match.")})
        if attrs.get("role") == User.Roles.ADMIN:
            raise serializers.ValidationError({"role": _("Direct registration of administrator accounts is not allowed.")})
        return attrs

    def create(self, validated_data):
        validated_data.pop("confirm_password")
        password = validated_data.pop("password")
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class AdminCreateSerializer(RegisterSerializer):
    class Meta(RegisterSerializer.Meta):
        fields = [
            field for field in RegisterSerializer.Meta.fields if field != "role"
        ]

    def validate(self, attrs):
        attrs["role"] = User.Roles.ADMIN
        return super().validate(attrs)

    def create(self, validated_data):
        validated_data["role"] = User.Roles.ADMIN
        return super().create(validated_data)


class ProfileUpdateSerializer(serializers.Serializer):
    patient_profile = PatientProfileSerializer(required=False)
    doctor_profile = DoctorProfileSerializer(required=False)
    lab_profile = LabTechnicianProfileSerializer(required=False)
    admin_profile = AdminProfileSerializer(required=False)
    first_name = serializers.CharField(required=False)
    last_name = serializers.CharField(required=False)
    phone_number = serializers.CharField(required=False)
    date_of_birth = serializers.DateField(required=False)

    def update(self, instance: User, validated_data):
        profile_data = validated_data.pop("patient_profile", None)
        doctor_data = validated_data.pop("doctor_profile", None)
        lab_data = validated_data.pop("lab_profile", None)
        admin_data = validated_data.pop("admin_profile", None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if profile_data and hasattr(instance, "patient_profile"):
            for attr, value in profile_data.items():
                setattr(instance.patient_profile, attr, value)
            instance.patient_profile.save()

        if doctor_data and hasattr(instance, "doctor_profile"):
            for attr, value in doctor_data.items():
                setattr(instance.doctor_profile, attr, value)
            instance.doctor_profile.save()

        if lab_data and hasattr(instance, "lab_profile"):
            for attr, value in lab_data.items():
                setattr(instance.lab_profile, attr, value)
            instance.lab_profile.save()

        if admin_data and hasattr(instance, "admin_profile"):
            for attr, value in admin_data.items():
                setattr(instance.admin_profile, attr, value)
            instance.admin_profile.save()

        return instance

