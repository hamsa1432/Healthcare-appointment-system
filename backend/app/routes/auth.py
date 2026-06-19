from flask import Blueprint, request, jsonify
from flask_jwt_extended import (
    create_access_token, jwt_required, get_jwt_identity, get_jwt
)
from app.extensions import db
from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.utils.validators import validate_email, validate_required_fields
from app.utils.audit import log_action
from app.services.email_service import send_welcome_email

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# In-memory blocklist for logged-out tokens (use Redis in production)
BLOCKLIST = set()


@auth_bp.route('/register', methods=['POST'])
def register():
    """Register a new user (patient or doctor).
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [name, email, password, role]
          properties:
            name:
              type: string
            email:
              type: string
            password:
              type: string
            role:
              type: string
              enum: [patient, doctor]
            phone:
              type: string
            specialization:
              type: string
            qualification:
              type: string
            experience:
              type: integer
            hospital_id:
              type: integer
            location:
              type: string
    responses:
      201:
        description: User registered successfully
      400:
        description: Validation error
      409:
        description: Email already exists
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    missing = validate_required_fields(data, ['name', 'email', 'password', 'role'])
    if missing:
        return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

    if not validate_email(data['email']):
        return jsonify({'error': 'Invalid email format'}), 400

    if len(data['password']) < 6:
        return jsonify({'error': 'Password must be at least 6 characters'}), 400

    if data['role'] not in ('patient', 'doctor'):
        return jsonify({'error': 'Role must be patient or doctor'}), 400

    if User.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Email already registered'}), 409

    user = User(
        name=data['name'],
        email=data['email'],
        role=data['role'],
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.flush()  # Get user.id before committing

    # Create role-specific profile
    if data['role'] == 'patient':
        patient = Patient(
            user_id=user.id,
            phone=data.get('phone', ''),
        )
        db.session.add(patient)
    elif data['role'] == 'doctor':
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
    log_action('REGISTER', 'user', user.id, f'New {data["role"]} registered')
    send_welcome_email(user.email, user.name)

    token = create_access_token(identity=str(user.id))

    return jsonify({
        'message': 'Registration successful',
        'user': user.to_dict(),
        'access_token': token,
    }), 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """Login and receive JWT token.
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email, password]
          properties:
            email:
              type: string
            password:
              type: string
    responses:
      200:
        description: Login successful
      401:
        description: Invalid credentials
    """
    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    missing = validate_required_fields(data, ['email', 'password'])
    if missing:
        return jsonify({'error': f'Missing fields: {", ".join(missing)}'}), 400

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return jsonify({'error': 'Invalid email or password'}), 401

    if not user.is_active:
        return jsonify({'error': 'Account is deactivated. Contact admin.'}), 403

    token = create_access_token(identity=str(user.id))
    log_action('LOGIN', 'user', user.id)

    # Build response with role-specific profile data
    response_data = {
        'message': 'Login successful',
        'user': user.to_dict(),
        'access_token': token,
    }

    if user.role == 'patient' and user.patient:
        response_data['profile'] = user.patient.to_dict()
    elif user.role == 'doctor' and user.doctor:
        response_data['profile'] = user.doctor.to_dict()

    return jsonify(response_data), 200


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    """Logout and invalidate token.
    ---
    tags:
      - Authentication
    security:
      - Bearer: []
    responses:
      200:
        description: Logged out successfully
    """
    jti = get_jwt()['jti']
    BLOCKLIST.add(jti)
    user_id = get_jwt_identity()
    log_action('LOGOUT', 'user', int(user_id))
    return jsonify({'message': 'Logged out successfully'}), 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def get_current_user():
    """Get current authenticated user info.
    ---
    tags:
      - Authentication
    security:
      - Bearer: []
    responses:
      200:
        description: Current user data
    """
    user_id = get_jwt_identity()
    user = User.query.get(int(user_id))
    if not user:
        return jsonify({'error': 'User not found'}), 404

    response = {'user': user.to_dict()}
    if user.role == 'patient' and user.patient:
        response['profile'] = user.patient.to_dict()
    elif user.role == 'doctor' and user.doctor:
        response['profile'] = user.doctor.to_dict()

    return jsonify(response), 200


@auth_bp.route('/reset-password', methods=['POST'])
def reset_password():
    """Request password reset (stub).
    ---
    tags:
      - Authentication
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email]
          properties:
            email:
              type: string
    responses:
      200:
        description: Reset email sent
    """
    data = request.get_json()
    email = data.get('email', '') if data else ''
    if not email:
        return jsonify({'error': 'Email is required'}), 400

    # Always return success to avoid email enumeration
    user = User.query.filter_by(email=email).first()
    if user:
        from app.services.email_service import send_password_reset
        send_password_reset(email, 'stub-reset-token')

    return jsonify({'message': 'If the email exists, a reset link has been sent.'}), 200
