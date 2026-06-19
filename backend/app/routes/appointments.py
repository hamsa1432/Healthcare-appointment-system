from datetime import datetime, time
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.appointment import Appointment
from app.utils.validators import validate_date, validate_time, validate_required_fields
from app.utils.audit import log_action
from app.services.email_service import (
    send_appointment_confirmation,
    send_appointment_status_update,
)

appointments_bp = Blueprint('appointments', __name__, url_prefix='/api/appointments')


@appointments_bp.route('', methods=['POST'])
@jwt_required()
def create_appointment():
    """Book a new appointment.
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [doctor_id, appointment_date, appointment_time]
          properties:
            doctor_id:
              type: integer
            appointment_date:
              type: string
              format: date
            appointment_time:
              type: string
            notes:
              type: string
    responses:
      201:
        description: Appointment booked
      400:
        description: Validation error
      409:
        description: Time slot conflict
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    missing = validate_required_fields(data, ['doctor_id', 'appointment_date', 'appointment_time'])
    if missing:
        return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

    if not validate_date(data['appointment_date']):
        return jsonify({'error': 'Invalid date format (use YYYY-MM-DD)'}), 400
    if not validate_time(data['appointment_time']):
        return jsonify({'error': 'Invalid time format (use HH:MM)'}), 400

    doctor = Doctor.query.get(data['doctor_id'])
    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404

    # Determine patient
    if current_user.role == 'patient':
        patient = Patient.query.filter_by(user_id=int(user_id)).first()
        if not patient:
            return jsonify({'error': 'Patient profile not found'}), 404
    elif current_user.role in ('admin', 'doctor'):
        patient_id = data.get('patient_id')
        if not patient_id:
            return jsonify({'error': 'patient_id required for admin/doctor booking'}), 400
        patient = Patient.query.get(patient_id)
        if not patient:
            return jsonify({'error': 'Patient not found'}), 404
    else:
        return jsonify({'error': 'Unauthorized'}), 403

    appt_date = datetime.strptime(data['appointment_date'], '%Y-%m-%d').date()
    appt_time = datetime.strptime(data['appointment_time'], '%H:%M').time()

    # Check for time slot conflict
    conflict = Appointment.query.filter(
        Appointment.doctor_id == doctor.id,
        Appointment.appointment_date == appt_date,
        Appointment.appointment_time == appt_time,
        Appointment.status.in_(['pending', 'approved']),
    ).first()

    if conflict:
        return jsonify({'error': 'This time slot is already booked'}), 409

    appointment = Appointment(
        patient_id=patient.id,
        doctor_id=doctor.id,
        appointment_date=appt_date,
        appointment_time=appt_time,
        status='pending',
        notes=data.get('notes', ''),
    )
    db.session.add(appointment)
    db.session.commit()

    log_action('CREATE', 'appointment', appointment.id, f'Booked with Dr. {doctor.user.name}')
    send_appointment_confirmation(
        patient.user.email, doctor.user.name,
        data['appointment_date'], data['appointment_time']
    )

    return jsonify({'message': 'Appointment booked', 'appointment': appointment.to_dict()}), 201


@appointments_bp.route('', methods=['GET'])
@jwt_required()
def get_appointments():
    """Get appointments (filtered by role).
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - name: status
        in: query
        type: string
      - name: date
        in: query
        type: string
      - name: page
        in: query
        type: integer
      - name: per_page
        in: query
        type: integer
    responses:
      200:
        description: List of appointments
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    query = Appointment.query

    # Role-based filtering
    if current_user.role == 'patient':
        patient = Patient.query.filter_by(user_id=int(user_id)).first()
        if not patient:
            return jsonify({'appointments': [], 'total': 0}), 200
        query = query.filter(Appointment.patient_id == patient.id)
    elif current_user.role == 'doctor':
        doctor = Doctor.query.filter_by(user_id=int(user_id)).first()
        if not doctor:
            return jsonify({'appointments': [], 'total': 0}), 200
        query = query.filter(Appointment.doctor_id == doctor.id)
    # Admin sees all

    # Filters
    status = request.args.get('status')
    if status and status in Appointment.STATUSES:
        query = query.filter(Appointment.status == status)

    date_str = request.args.get('date')
    if date_str and validate_date(date_str):
        query = query.filter(Appointment.appointment_date == datetime.strptime(date_str, '%Y-%m-%d').date())

    # Sort by date descending
    query = query.order_by(Appointment.appointment_date.desc(), Appointment.appointment_time.desc())

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    per_page = min(per_page, 50)

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'appointments': [a.to_dict() for a in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page,
    }), 200


@appointments_bp.route('/<int:appt_id>', methods=['GET'])
@jwt_required()
def get_appointment(appt_id):
    """Get a specific appointment.
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    responses:
      200:
        description: Appointment details
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    appointment = Appointment.query.get(appt_id)

    if not appointment:
        return jsonify({'error': 'Appointment not found'}), 404

    # Access check
    if current_user.role == 'patient':
        patient = Patient.query.filter_by(user_id=int(user_id)).first()
        if not patient or appointment.patient_id != patient.id:
            return jsonify({'error': 'Unauthorized'}), 403
    elif current_user.role == 'doctor':
        doctor = Doctor.query.filter_by(user_id=int(user_id)).first()
        if not doctor or appointment.doctor_id != doctor.id:
            return jsonify({'error': 'Unauthorized'}), 403

    return jsonify({'appointment': appointment.to_dict()}), 200


@appointments_bp.route('/<int:appt_id>', methods=['PUT'])
@jwt_required()
def update_appointment(appt_id):
    """Update appointment (status, reschedule, notes).
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    parameters:
      - in: body
        name: body
        schema:
          type: object
          properties:
            status:
              type: string
              enum: [pending, approved, rejected, completed, cancelled]
            appointment_date:
              type: string
            appointment_time:
              type: string
            notes:
              type: string
    responses:
      200:
        description: Appointment updated
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    appointment = Appointment.query.get(appt_id)

    if not appointment:
        return jsonify({'error': 'Appointment not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Status transitions
    if 'status' in data:
        new_status = data['status']
        if new_status not in Appointment.STATUSES:
            return jsonify({'error': 'Invalid status'}), 400

        # Doctors can approve/reject/complete
        if current_user.role == 'doctor':
            doctor = Doctor.query.filter_by(user_id=int(user_id)).first()
            if not doctor or appointment.doctor_id != doctor.id:
                return jsonify({'error': 'Unauthorized'}), 403
            if new_status not in ('approved', 'rejected', 'completed'):
                return jsonify({'error': 'Doctors can only approve, reject, or complete'}), 400

        # Patients can cancel
        elif current_user.role == 'patient':
            patient = Patient.query.filter_by(user_id=int(user_id)).first()
            if not patient or appointment.patient_id != patient.id:
                return jsonify({'error': 'Unauthorized'}), 403
            if new_status != 'cancelled':
                return jsonify({'error': 'Patients can only cancel appointments'}), 400

        # Admin can set any status
        elif current_user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403

        appointment.status = new_status

        send_appointment_status_update(
            appointment.patient.user.email,
            appointment.doctor.user.name,
            new_status,
            str(appointment.appointment_date),
            str(appointment.appointment_time),
        )

    # Reschedule
    if 'appointment_date' in data:
        if not validate_date(data['appointment_date']):
            return jsonify({'error': 'Invalid date format'}), 400
        appointment.appointment_date = datetime.strptime(data['appointment_date'], '%Y-%m-%d').date()

    if 'appointment_time' in data:
        if not validate_time(data['appointment_time']):
            return jsonify({'error': 'Invalid time format'}), 400
        appointment.appointment_time = datetime.strptime(data['appointment_time'], '%H:%M').time()

    if 'notes' in data:
        appointment.notes = data['notes']

    db.session.commit()
    log_action('UPDATE', 'appointment', appointment.id, f'Status: {appointment.status}')

    return jsonify({'message': 'Appointment updated', 'appointment': appointment.to_dict()}), 200


@appointments_bp.route('/<int:appt_id>', methods=['DELETE'])
@jwt_required()
def delete_appointment(appt_id):
    """Delete an appointment (admin only).
    ---
    tags:
      - Appointments
    security:
      - Bearer: []
    responses:
      200:
        description: Appointment deleted
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))

    if current_user.role != 'admin':
        return jsonify({'error': 'Admin access required'}), 403

    appointment = Appointment.query.get(appt_id)
    if not appointment:
        return jsonify({'error': 'Appointment not found'}), 404

    db.session.delete(appointment)
    db.session.commit()

    log_action('DELETE', 'appointment', appt_id)
    return jsonify({'message': 'Appointment deleted'}), 200
