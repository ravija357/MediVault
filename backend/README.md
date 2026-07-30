# MediVault Backend APIs

## Authentication
- `POST /api/auth/register` - Register a new patient
- `POST /api/auth/login` - Login user
- `POST /api/auth/google-login` - Google OAuth login
- `GET /api/auth/mfa/setup` - Setup TOTP MFA
- `POST /api/auth/mfa/verify` - Verify TOTP MFA

## Appointments
- `GET /api/appointments` - Get appointments for user
- `POST /api/appointments` - Create a new appointment
- `PUT /api/appointments/:id` - Update appointment status

## Prescriptions
- `GET /api/prescriptions` - Get prescriptions for user
- `POST /api/prescriptions` - Create a new prescription
- `POST /api/prescriptions/:id/pay` - Pay a prescription
