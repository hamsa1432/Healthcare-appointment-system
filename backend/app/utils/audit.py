from flask import request
from flask_jwt_extended import get_jwt_identity
from app.extensions import db
from app.models.audit_log import AuditLog


def log_action(action, resource, resource_id=None, details=None):
    """Create an audit log entry for the current request.

    Args:
        action: The action performed (e.g., 'CREATE', 'UPDATE', 'DELETE', 'LOGIN')
        resource: The resource type (e.g., 'appointment', 'user', 'doctor')
        resource_id: Optional ID of the affected resource
        details: Optional details string
    """
    try:
        user_id = None
        try:
            user_id = get_jwt_identity()
        except Exception:
            pass

        ip_address = request.remote_addr if request else None

        log = AuditLog(
            user_id=user_id,
            action=action,
            resource=resource,
            resource_id=resource_id,
            details=details,
            ip_address=ip_address,
        )
        db.session.add(log)
        db.session.commit()
    except Exception as e:
        # Audit logging should never break the main flow
        db.session.rollback()
        print(f'[AUDIT] Failed to log action: {e}')
