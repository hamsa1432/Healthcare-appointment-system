from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.models.patient import Patient
from app.middleware.auth_middleware import admin_required
from app.utils.audit import log_action

patients_bp = Blueprint('patients', __name__, url_prefix='/api/patients')


@patients_bp.route('', methods=['GET'])
@jwt_required()
def get_patients():
    """Get all patients (admin/doctor only).
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    parameters:
      - name: page
        in: query
        type: integer
      - name: per_page
        in: query
        type: integer
      - name: name
        in: query
        type: string
    responses:
      200:
        description: List of patients
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))

    if current_user.role not in ('admin', 'doctor'):
        return jsonify({'error': 'Access denied'}), 403

    query = Patient.query.join(User)

    name = request.args.get('name')
    if name:
        query = query.filter(User.name.ilike(f'%{name}%'))

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    per_page = min(per_page, 50)

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'patients': [p.to_dict() for p in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page,
    }), 200


@patients_bp.route('/<int:patient_id>', methods=['GET'])
@jwt_required()
def get_patient(patient_id):
    """Get a specific patient.
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    responses:
      200:
        description: Patient details
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    patient = Patient.query.get(patient_id)

    if not patient:
        return jsonify({'error': 'Patient not found'}), 404

    # Only the patient themselves, doctors, or admin can view
    if current_user.role == 'patient' and patient.user_id != int(user_id):
        return jsonify({'error': 'Unauthorized'}), 403

    return jsonify({'patient': patient.to_dict()}), 200


@patients_bp.route('/<int:patient_id>', methods=['PUT'])
@jwt_required()
def update_patient(patient_id):
    """Update patient profile.
    ---
    tags:
      - Patients
    security:
      - Bearer: []
    responses:
      200:
        description: Patient updated
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    patient = Patient.query.get(patient_id)

    if not patient:
        return jsonify({'error': 'Patient not found'}), 404

    # Only the patient or admin can update
    if current_user.role != 'admin' and patient.user_id != int(user_id):
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Update user fields
    if 'name' in data:
        patient.user.name = data['name']
    if 'email' in data:
        existing = User.query.filter_by(email=data['email']).first()
        if existing and existing.id != patient.user_id:
            return jsonify({'error': 'Email already in use'}), 409
        patient.user.email = data['email']

    # Update patient fields
    updatable = ['phone', 'dob', 'gender', 'address', 'medical_history']
    for field in updatable:
        if field in data:
            if field == 'dob':
                from datetime import date
                try:
                    setattr(patient, field, date.fromisoformat(data[field]))
                except (ValueError, TypeError):
                    return jsonify({'error': 'Invalid date format for dob (use YYYY-MM-DD)'}), 400
            else:
                setattr(patient, field, data[field])

    db.session.commit()
    log_action('UPDATE', 'patient', patient.id)
    return jsonify({'message': 'Patient updated', 'patient': patient.to_dict()}), 200
