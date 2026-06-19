from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from app.extensions import db
from app.models.hospital import Hospital
from app.middleware.auth_middleware import admin_required
from app.utils.audit import log_action

hospitals_bp = Blueprint('hospitals', __name__, url_prefix='/api/hospitals')


@hospitals_bp.route('', methods=['GET'])
def get_hospitals():
    """Get all hospitals.
    ---
    tags:
      - Hospitals
    responses:
      200:
        description: List of hospitals
    """
    hospitals = Hospital.query.all()
    return jsonify({'hospitals': [h.to_dict() for h in hospitals]}), 200


@hospitals_bp.route('/<int:hospital_id>', methods=['GET'])
def get_hospital(hospital_id):
    """Get a specific hospital.
    ---
    tags:
      - Hospitals
    responses:
      200:
        description: Hospital details
    """
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return jsonify({'error': 'Hospital not found'}), 404
    return jsonify({'hospital': hospital.to_dict()}), 200


@hospitals_bp.route('', methods=['POST'])
@admin_required
def create_hospital():
    """Create a hospital (admin only).
    ---
    tags:
      - Hospitals
    security:
      - Bearer: []
    responses:
      201:
        description: Hospital created
    """
    data = request.get_json()
    if not data or not data.get('name'):
        return jsonify({'error': 'Hospital name is required'}), 400

    hospital = Hospital(
        name=data['name'],
        address=data.get('address', ''),
        phone=data.get('phone', ''),
        email=data.get('email', ''),
    )
    db.session.add(hospital)
    db.session.commit()

    log_action('CREATE', 'hospital', hospital.id)
    return jsonify({'message': 'Hospital created', 'hospital': hospital.to_dict()}), 201


@hospitals_bp.route('/<int:hospital_id>', methods=['PUT'])
@admin_required
def update_hospital(hospital_id):
    """Update a hospital (admin only).
    ---
    tags:
      - Hospitals
    security:
      - Bearer: []
    responses:
      200:
        description: Hospital updated
    """
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return jsonify({'error': 'Hospital not found'}), 404

    data = request.get_json()
    if not data:
        return jsonify({'error': 'No data provided'}), 400

    for field in ['name', 'address', 'phone', 'email']:
        if field in data:
            setattr(hospital, field, data[field])

    db.session.commit()
    log_action('UPDATE', 'hospital', hospital.id)
    return jsonify({'message': 'Hospital updated', 'hospital': hospital.to_dict()}), 200


@hospitals_bp.route('/<int:hospital_id>', methods=['DELETE'])
@admin_required
def delete_hospital(hospital_id):
    """Delete a hospital (admin only).
    ---
    tags:
      - Hospitals
    security:
      - Bearer: []
    responses:
      200:
        description: Hospital deleted
    """
    hospital = Hospital.query.get(hospital_id)
    if not hospital:
        return jsonify({'error': 'Hospital not found'}), 404

    db.session.delete(hospital)
    db.session.commit()

    log_action('DELETE', 'hospital', hospital_id)
    return jsonify({'message': 'Hospital deleted'}), 200
