from datetime import datetime, timedelta
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from sqlalchemy import func, extract
from app.extensions import db
from app.models.user import User
from app.models.patient import Patient
from app.models.doctor import Doctor
from app.models.appointment import Appointment
from app.models.hospital import Hospital
from app.models.audit_log import AuditLog
from app.middleware.auth_middleware import admin_required
from app.utils.audit import log_action

admin_bp = Blueprint('admin', __name__, url_prefix='/api/admin')


@admin_bp.route('/stats', methods=['GET'])
@admin_required
def get_stats():
    """Get system-wide statistics for admin dashboard.
    ---
    tags:
      - Admin
    security:
      - Bearer: []
    responses:
      200:
        description: System statistics
    """
    total_patients = Patient.query.count()
    total_doctors = Doctor.query.count()
    total_appointments = Appointment.query.count()
    completed_appointments = Appointment.query.filter_by(status='completed').count()
    pending_appointments = Appointment.query.filter_by(status='pending').count()
    approved_appointments = Appointment.query.filter_by(status='approved').count()
    cancelled_appointments = Appointment.query.filter_by(status='cancelled').count()
    total_hospitals = Hospital.query.count()

    # Monthly statistics (last 12 months)
    monthly_stats = []
    now = datetime.utcnow()
    for i in range(11, -1, -1):
        month_start = (now.replace(day=1) - timedelta(days=i * 30)).replace(day=1)
        if month_start.month == 12:
            month_end = month_start.replace(year=month_start.year + 1, month=1, day=1)
        else:
            month_end = month_start.replace(month=month_start.month + 1, day=1)

        count = Appointment.query.filter(
            Appointment.created_at >= month_start,
            Appointment.created_at < month_end,
        ).count()

        monthly_stats.append({
            'month': month_start.strftime('%b %Y'),
            'count': count,
        })

    # Specialization distribution
    specialization_stats = db.session.query(
        Doctor.specialization,
        func.count(Doctor.id)
    ).group_by(Doctor.specialization).all()

    # Recent activity
    recent_logs = AuditLog.query.order_by(
        AuditLog.created_at.desc()
    ).limit(20).all()

    return jsonify({
        'total_patients': total_patients,
        'total_doctors': total_doctors,
        'total_appointments': total_appointments,
        'completed_appointments': completed_appointments,
        'pending_appointments': pending_appointments,
        'approved_appointments': approved_appointments,
        'cancelled_appointments': cancelled_appointments,
        'total_hospitals': total_hospitals,
        'monthly_stats': monthly_stats,
        'specialization_stats': [
            {'specialization': s[0] or 'Unknown', 'count': s[1]}
            for s in specialization_stats
        ],
        'recent_activity': [log.to_dict() for log in recent_logs],
    }), 200


@admin_bp.route('/users', methods=['GET'])
@admin_required
def get_users():
    """Get all users.
    ---
    tags:
      - Admin
    security:
      - Bearer: []
    responses:
      200:
        description: List of users
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    role = request.args.get('role')

    query = User.query
    if role:
        query = query.filter_by(role=role)

    pagination = query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    return jsonify({
        'users': [u.to_dict() for u in pagination.items],
        'total': pagination.total,
        'pages': pagination.pages,
        'current_page': pagination.page,
    }), 200


@admin_bp.route('/users/<int:user_id>/toggle-active', methods=['PUT'])
@admin_required
def toggle_user_active(user_id):
    """Activate or deactivate a user account.
    ---
    tags:
      - Admin
    security:
      - Bearer: []
    responses:
      200:
        description: User status toggled
    """
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    user.is_active = not user.is_active
    db.session.commit()

    status = 'activated' if user.is_active else 'deactivated'
    log_action('UPDATE', 'user', user.id, f'Account {status}')
    return jsonify({'message': f'User {status}', 'user': user.to_dict()}), 200


@admin_bp.route('/users/<int:user_id>', methods=['DELETE'])
@admin_required
def delete_user(user_id):
    """Delete a user account.
    ---
    tags:
      - Admin
    security:
      - Bearer: []
    responses:
      200:
        description: User deleted
    """
    user = User.query.get(user_id)
    if not user:
        return jsonify({'error': 'User not found'}), 404

    if user.role == 'admin':
        return jsonify({'error': 'Cannot delete admin accounts'}), 400

    db.session.delete(user)
    db.session.commit()

    log_action('DELETE', 'user', user_id)
    return jsonify({'message': 'User deleted'}), 200
