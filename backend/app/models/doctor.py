import json
from datetime import datetime
from app.extensions import db


class Doctor(db.Model):
    __tablename__ = 'doctors'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, unique=True)
    specialization = db.Column(db.String(100))
    qualification = db.Column(db.String(255))
    experience = db.Column(db.Integer, default=0)
    hospital_id = db.Column(db.Integer, db.ForeignKey('hospitals.id', ondelete='SET NULL'))
    location = db.Column(db.String(200))
    availability = db.Column(db.Text)  # JSON string
    profile_image = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    updated_at = db.Column(db.DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    hospital = db.relationship('Hospital', backref='doctors')
    appointments = db.relationship('Appointment', backref='doctor', lazy='dynamic', cascade='all, delete-orphan')

    def get_availability(self):
        """Parse availability JSON string."""
        if self.availability:
            try:
                return json.loads(self.availability)
            except (json.JSONDecodeError, TypeError):
                return {}
        return {}

    def set_availability(self, availability_dict):
        """Set availability from dictionary."""
        self.availability = json.dumps(availability_dict)

    def to_dict(self):
        """Serialize doctor to dictionary."""
        return {
            'id': self.id,
            'user_id': self.user_id,
            'name': self.user.name if self.user else None,
            'email': self.user.email if self.user else None,
            'specialization': self.specialization,
            'qualification': self.qualification,
            'experience': self.experience,
            'hospital_id': self.hospital_id,
            'hospital_name': self.hospital.name if self.hospital else None,
            'location': self.location,
            'availability': self.get_availability(),
            'profile_image': self.profile_image,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'updated_at': self.updated_at.isoformat() if self.updated_at else None,
        }

    def __repr__(self):
        return f'<Doctor {self.user_id} - {self.specialization}>'
