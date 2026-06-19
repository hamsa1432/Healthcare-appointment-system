"""Stub email service — logs to console by default.

To enable real emails, configure SMTP settings in .env and
replace the print statements with actual email sending logic.
"""


def send_appointment_confirmation(patient_email, doctor_name, date, time):
    """Send appointment booking confirmation to patient."""
    print(f'[EMAIL] Appointment confirmation to {patient_email}: '
          f'Dr. {doctor_name} on {date} at {time}')


def send_appointment_status_update(patient_email, doctor_name, status, date, time):
    """Send appointment status change notification."""
    print(f'[EMAIL] Status update to {patient_email}: '
          f'Appointment with Dr. {doctor_name} on {date} at {time} is now {status}')


def send_appointment_reminder(patient_email, doctor_name, date, time):
    """Send appointment reminder."""
    print(f'[EMAIL] Reminder to {patient_email}: '
          f'Upcoming appointment with Dr. {doctor_name} on {date} at {time}')


def send_password_reset(email, reset_token):
    """Send password reset link."""
    print(f'[EMAIL] Password reset link sent to {email} with token: {reset_token[:8]}...')


def send_welcome_email(email, name):
    """Send welcome email after registration."""
    print(f'[EMAIL] Welcome email sent to {email} for user {name}')
