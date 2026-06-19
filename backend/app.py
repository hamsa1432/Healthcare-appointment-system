"""Healthcare Appointment System — Flask Backend Entry Point"""
from app import create_app
from app.extensions import db
from app.models import User, Patient, Doctor, Appointment, Hospital, AuditLog

app = create_app()


def seed_database():
    """Seed the database with initial data if empty."""
    import json

    if User.query.first() is not None:
        return  # Already seeded

    print('[SEED] Seeding database with initial data...')

    # Admin
    admin = User(name='System Admin', email='admin@healthcare.com', role='admin')
    admin.set_password('admin123')
    db.session.add(admin)

    # Hospitals
    hospitals_data = [
        {'name': 'City General Hospital', 'address': '123 Main Street, Downtown, NY 10001', 'phone': '(212) 555-0101', 'email': 'info@citygeneral.com'},
        {'name': 'Sunrise Medical Center', 'address': '456 Oak Avenue, Midtown, NY 10018', 'phone': '(212) 555-0202', 'email': 'contact@sunrisemedical.com'},
        {'name': 'Green Valley Clinic', 'address': '789 Pine Road, Uptown, NY 10029', 'phone': '(212) 555-0303', 'email': 'hello@greenvalley.com'},
    ]
    hospitals = []
    for h in hospitals_data:
        hospital = Hospital(**h)
        db.session.add(hospital)
        hospitals.append(hospital)

    db.session.flush()

    # Doctors
    doctors_data = [
        {'name': 'Dr. Sarah Johnson', 'email': 'sarah.johnson@healthcare.com', 'spec': 'Cardiology', 'qual': 'MD, FACC', 'exp': 15, 'hosp_idx': 0},
        {'name': 'Dr. Michael Chen', 'email': 'michael.chen@healthcare.com', 'spec': 'Dermatology', 'qual': 'MD, Board Certified', 'exp': 10, 'hosp_idx': 1},
        {'name': 'Dr. Emily Williams', 'email': 'emily.williams@healthcare.com', 'spec': 'Pediatrics', 'qual': 'MD, FAAP', 'exp': 12, 'hosp_idx': 0},
        {'name': 'Dr. James Rodriguez', 'email': 'james.rodriguez@healthcare.com', 'spec': 'Orthopedics', 'qual': 'MD, Orthopedic Surgery', 'exp': 20, 'hosp_idx': 2},
        {'name': 'Dr. Lisa Patel', 'email': 'lisa.patel@healthcare.com', 'spec': 'Neurology', 'qual': 'MD, PhD Neuroscience', 'exp': 18, 'hosp_idx': 1},
    ]

    availability = json.dumps({
        'monday': ['09:00', '10:00', '11:00', '14:00', '15:00'],
        'tuesday': ['09:00', '10:00', '11:00', '14:00', '15:00'],
        'wednesday': ['09:00', '10:00', '11:00'],
        'thursday': ['09:00', '10:00', '11:00', '14:00', '15:00'],
        'friday': ['09:00', '10:00', '11:00'],
    })

    doctors = []
    for dd in doctors_data:
        user = User(name=dd['name'], email=dd['email'], role='doctor')
        user.set_password('doctor123')
        db.session.add(user)
        db.session.flush()
        doctor = Doctor(
            user_id=user.id,
            specialization=dd['spec'],
            qualification=dd['qual'],
            experience=dd['exp'],
            hospital_id=hospitals[dd['hosp_idx']].id,
            location='New York, NY',
            availability=availability,
        )
        db.session.add(doctor)
        doctors.append(doctor)

    db.session.flush()

    # Patients
    patients_data = [
        {'name': 'Alice Brown', 'email': 'alice.brown@email.com', 'phone': '(212) 555-1001', 'dob': '1990-05-15', 'gender': 'female', 'address': '100 Broadway, New York, NY 10005', 'history': 'Mild asthma, seasonal allergies'},
        {'name': 'Bob Martinez', 'email': 'bob.martinez@email.com', 'phone': '(212) 555-1002', 'dob': '1985-08-22', 'gender': 'male', 'address': '200 Park Avenue, New York, NY 10017', 'history': 'Type 2 diabetes'},
        {'name': 'Carol Davis', 'email': 'carol.davis@email.com', 'phone': '(212) 555-1003', 'dob': '1992-11-30', 'gender': 'female', 'address': '300 Lexington Ave, New York, NY 10016', 'history': 'No significant history'},
        {'name': 'David Wilson', 'email': 'david.wilson@email.com', 'phone': '(212) 555-1004', 'dob': '1978-03-10', 'gender': 'male', 'address': '400 Madison Ave, New York, NY 10022', 'history': 'Hypertension'},
        {'name': 'Eva Thompson', 'email': 'eva.thompson@email.com', 'phone': '(212) 555-1005', 'dob': '1995-07-20', 'gender': 'female', 'address': '500 Fifth Ave, New York, NY 10036', 'history': 'Migraine history'},
    ]

    patients = []
    for pd_item in patients_data:
        from datetime import date
        user = User(name=pd_item['name'], email=pd_item['email'], role='patient')
        user.set_password('patient123')
        db.session.add(user)
        db.session.flush()
        patient = Patient(
            user_id=user.id,
            phone=pd_item['phone'],
            dob=date.fromisoformat(pd_item['dob']),
            gender=pd_item['gender'],
            address=pd_item['address'],
            medical_history=pd_item['history'],
        )
        db.session.add(patient)
        patients.append(patient)

    db.session.flush()

    # Appointments
    from datetime import date, time
    appointments_data = [
        {'patient_idx': 0, 'doctor_idx': 0, 'date': '2026-06-18', 'time': '09:00', 'status': 'approved', 'notes': 'Annual cardiac checkup'},
        {'patient_idx': 0, 'doctor_idx': 1, 'date': '2026-06-20', 'time': '10:00', 'status': 'pending', 'notes': 'Skin rash consultation'},
        {'patient_idx': 1, 'doctor_idx': 0, 'date': '2026-06-18', 'time': '10:00', 'status': 'approved', 'notes': 'Cardiac screening'},
        {'patient_idx': 1, 'doctor_idx': 2, 'date': '2026-06-19', 'time': '08:00', 'status': 'completed', 'notes': 'Pediatric referral'},
        {'patient_idx': 2, 'doctor_idx': 3, 'date': '2026-06-22', 'time': '09:00', 'status': 'pending', 'notes': 'Knee pain evaluation'},
        {'patient_idx': 2, 'doctor_idx': 4, 'date': '2026-06-23', 'time': '14:00', 'status': 'pending', 'notes': 'Headache consultation'},
        {'patient_idx': 3, 'doctor_idx': 0, 'date': '2026-06-17', 'time': '14:00', 'status': 'completed', 'notes': 'Blood pressure monitoring'},
        {'patient_idx': 3, 'doctor_idx': 4, 'date': '2026-06-25', 'time': '10:00', 'status': 'approved', 'notes': 'Neurological assessment'},
        {'patient_idx': 4, 'doctor_idx': 1, 'date': '2026-06-21', 'time': '14:00', 'status': 'cancelled', 'notes': 'Acne treatment — cancelled'},
        {'patient_idx': 4, 'doctor_idx': 2, 'date': '2026-06-24', 'time': '09:00', 'status': 'pending', 'notes': 'Vaccination appointment'},
    ]
    for ad in appointments_data:
        h, m = ad['time'].split(':')
        appt = Appointment(
            patient_id=patients[ad['patient_idx']].id,
            doctor_id=doctors[ad['doctor_idx']].id,
            appointment_date=date.fromisoformat(ad['date']),
            appointment_time=time(int(h), int(m)),
            status=ad['status'],
            notes=ad['notes'],
        )
        db.session.add(appt)

    db.session.commit()
    print('[SEED] Database seeded successfully!')


# Create tables and seed on startup
with app.app_context():
    db.create_all()
    seed_database()


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
