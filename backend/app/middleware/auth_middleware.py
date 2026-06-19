from functools import wraps
from flask import jsonify
from flask_jwt_extended import verify_jwt_in_request, get_jwt_identity
from app.models.user import User


def admin_required(fn):
    """Decorator that ensures the current user is an admin."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or user.role != 'admin':
            return jsonify({'error': 'Admin access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


def doctor_required(fn):
    """Decorator that ensures the current user is a doctor."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or user.role != 'doctor':
            return jsonify({'error': 'Doctor access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


def patient_required(fn):
    """Decorator that ensures the current user is a patient."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        verify_jwt_in_request()
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        if not user or user.role != 'patient':
            return jsonify({'error': 'Patient access required'}), 403
        return fn(*args, **kwargs)
    return wrapper


def role_required(*roles):
    """Decorator that ensures the current user has one of the specified roles."""
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user_id = get_jwt_identity()
            user = User.query.get(user_id)
            if not user or user.role not in roles:
                return jsonify({'error': f'Access restricted to: {", ".join(roles)}'}), 403
            return fn(*args, **kwargs)
        return wrapper
    return decorator
