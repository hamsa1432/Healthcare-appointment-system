from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.extensions import db
from app.models.user import User
from app.models.doctor import Doctor
from app.models.hospital import Hospital
from app.middleware.auth_middleware import admin_required, role_required
from app.services.file_service import save_profile_image
from app.utils.audit import log_action

doctors_bp = Blueprint('doctors', __name__, url_prefix='/api/doctors')


@doctors_bp.route('', methods=['GET'])
def get_doctors():
    """Get all doctors with optional filtering.
    ---
    tags:
      - Doctors
    parameters:
      - name: specialization
        in: query
        type: string
      - name: hospital
        in: query
        type: string
      - name: location
        in: query
        type: string
      - name: name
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
        description: List of doctors
    """
    query = Doctor.query.join(User).filter(User.is_active == True)

    # Filters
    specialization = request.args.get('specialization')
    if specialization:
        query = query.filter(Doctor.specialization.ilike(f'%{specialization}%'))

    hospital = request.args.get('hospital')
    if hospital:
        query = query.join(Hospital).filter(Hospital.name.ilike(f'%{hospital}%'))

    location = request.args.get('location')
    if location:
        query = query.filter(Doctor.location.ilike(f'%{location}%'))

    name = request.args.get('name')
    if name:
        query = query.filter(User.name.ilike(f'%{name}%'))

    # Pagination
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 10, type=int)
    per_page = min(per_page, 50)  # Cap at 50

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    return jsonify({
        'doctors': [d.to_dict() for d in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page,
    }), 200


@doctors_bp.route('/<int:doctor_id>', methods=['GET'])
def get_doctor(doctor_id):
    """Get a specific doctor by ID.
    ---
    tags:
      - Doctors
    parameters:
      - name: doctor_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Doctor details
      404:
        description: Doctor not found
    """
    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404
    return jsonify({'doctor': doctor.to_dict()}), 200


@doctors_bp.route('', methods=['POST'])
@admin_required
def create_doctor():
    """Create a new doctor (admin only).
    ---
    tags:
      - Doctors
    security:
      - Bearer: []
    responses:
      201:
        description: Doctor created
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Create user account for the doctor
    if User.query.filter_by(email=data.get('email', '')).first():
        return jsonify({'error': 'Email already exists'}), 409

    user = User(
        name=data.get('name', ''),
        email=data.get('email', ''),
        role='doctor',
    )
    user.set_password(data.get('password', 'doctor123'))
    db.session.add(user)
    db.session.flush()

    doctor = Doctor(
        user_id=user.id,
        specialization=data.get('specialization', ''),
        qualification=data.get('qualification', ''),
        experience=data.get('experience', 0),
        hospital_id=data.get('hospital_id'),
        location=data.get('location', ''),
    )
    db.session.add(doctor)
    db.session.commit()

    log_action('CREATE', 'doctor', doctor.id, f'Admin created doctor {user.name}')
    return jsonify({'message': 'Doctor created', 'doctor': doctor.to_dict()}), 201


@doctors_bp.route('/<int:doctor_id>', methods=['PUT'])
@jwt_required()
def update_doctor(doctor_id):
    """Update doctor profile.
    ---
    tags:
      - Doctors
    security:
      - Bearer: []
    parameters:
      - name: doctor_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Doctor updated
    """
    user_id = get_jwt_identity()
    current_user = User.query.get(int(user_id))
    doctor = Doctor.query.get(doctor_id)

    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404

    # Only the doctor themselves or admin can update
    if current_user.role != 'admin' and doctor.user_id != int(user_id):
        return jsonify({'error': 'Unauthorized'}), 403

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    # Update user fields
    if 'name' in data:
        doctor.user.name = data['name']
    if 'email' in data:
        existing = User.query.filter_by(email=data['email']).first()
        if existing and existing.id != doctor.user_id:
            return jsonify({'error': 'Email already in use'}), 409
        doctor.user.email = data['email']

    # Update doctor fields
    updatable = ['specialization', 'qualification', 'experience', 'hospital_id', 'location']
    for field in updatable:
        if field in data:
            setattr(doctor, field, data[field])

    if 'availability' in data:
        doctor.set_availability(data['availability'])

    db.session.commit()
    log_action('UPDATE', 'doctor', doctor.id)
    return jsonify({'message': 'Doctor updated', 'doctor': doctor.to_dict()}), 200


@doctors_bp.route('/<int:doctor_id>', methods=['DELETE'])
@admin_required
def delete_doctor(doctor_id):
    """Delete a doctor (admin only).
    ---
    tags:
      - Doctors
    security:
      - Bearer: []
    responses:
      200:
        description: Doctor deleted
    """
    doctor = Doctor.query.get(doctor_id)
    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404

    user = doctor.user
    db.session.delete(user)  # Cascades to doctor record
    db.session.commit()

    log_action('DELETE', 'doctor', doctor_id)
    return jsonify({'message': 'Doctor deleted'}), 200


@doctors_bp.route('/<int:doctor_id>/upload-image', methods=['POST'])
@jwt_required()
def upload_doctor_image(doctor_id):
    """Upload doctor profile image.
    ---
    tags:
      - Doctors
    security:
      - Bearer: []
    consumes:
      - multipart/form-data
    responses:
      200:
        description: Image uploaded
    """
    user_id = get_jwt_identity()
    doctor = Doctor.query.get(doctor_id)

    if not doctor:
        return jsonify({'error': 'Doctor not found'}), 404
    if doctor.user_id != int(user_id):
        current_user = User.query.get(int(user_id))
        if not current_user or current_user.role != 'admin':
            return jsonify({'error': 'Unauthorized'}), 403

    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided'}), 400

    file = request.files['image']
    image_path = save_profile_image(file)
    if not image_path:
        return jsonify({'error': 'Invalid image file'}), 400

    doctor.profile_image = image_path
    db.session.commit()

    return jsonify({'message': 'Image uploaded', 'image_url': image_path}), 200
