from datetime import datetime
from extensions import db, bcrypt


class User(db.Model):
    """
    Base user model for both patients and nurses.
    Stores authentication info and general user identity.
    """
    __tablename__ = "users"

    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password_hash = db.Column(db.String(255), nullable=False)
    role = db.Column(db.String(20), nullable=False)  # "patient" or "nurse"
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # One-to-one relationship: Only nurses have a NurseProfile
    nurse_profile = db.relationship("NurseProfile", backref="user", uselist=False)

    # Hash and store password
    def set_password(self, password: str):
        self.password_hash = bcrypt.generate_password_hash(password).decode("utf-8")

    # Verify provided password
    def check_password(self, password: str) -> bool:
        return bcrypt.check_password_hash(self.password_hash, password)


class NurseProfile(db.Model):
    """
    Profile details for nurses only.
    Contains professional info, services, and consultation preferences.
    """
    __tablename__ = "nurse_profiles"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    qualifications = db.Column(db.String(255))
    bio = db.Column(db.Text)
    services = db.Column(db.String(255))
    location = db.Column(db.String(120))
    consultation_modes = db.Column(db.String(50))  # "online", "in-person", "both"

    # One-to-many: A nurse can have many availability slots
    availability_slots = db.relationship(
        "AvailabilitySlot",
        backref="nurse_profile",
        lazy=True
    )


class AvailabilitySlot(db.Model):
    """
    Represents an available time slot created by a nurse.
    Nurses can offer online or in-person consultation slots.
    """
    __tablename__ = "availability_slots"

    id = db.Column(db.Integer, primary_key=True)
    nurse_profile_id = db.Column(db.Integer, db.ForeignKey("nurse_profiles.id"), nullable=False)

    start_time = db.Column(db.DateTime, nullable=False)
    end_time = db.Column(db.DateTime, nullable=False)

    mode = db.Column(db.String(20))  # online / in-person
    is_booked = db.Column(db.Boolean, default=False)

    # One-to-many: A slot can have one booking
    bookings = db.relationship(
        "Booking",
        back_populates="slot",
        lazy=True
    )


class Booking(db.Model):
    """
    Stores bookings made by patients for a nurse's available slot.
    Enforces one booking per slot through 'unique=True'.
    """
    __tablename__ = "bookings"

    id = db.Column(db.Integer, primary_key=True)

    nurse_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    slot_id = db.Column(
        db.Integer,
        db.ForeignKey("availability_slots.id"),
        nullable=False,
        unique=True  # ensures a slot cannot be double-booked
    )

    status = db.Column(db.String(20), default="pending")  # pending / confirmed / cancelled
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationship to nurse user
    nurse = db.relationship(
        "User",
        foreign_keys=[nurse_id],
        backref="received_bookings"
    )

    # Relationship to patient user
    patient = db.relationship(
        "User",
        foreign_keys=[patient_id],
        backref="made_bookings"
    )

    # Relationship to the booked slot
    slot = db.relationship(
        "AvailabilitySlot",
        back_populates="bookings"
    )


class SlotRequest(db.Model):
    """
    Represents a patient's request for a time slot that does not exist yet.
    Nurses can review these and manually create new availability if needed.
    """
    __tablename__ = "slot_requests"

    id = db.Column(db.Integer, primary_key=True)

    nurse_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    patient_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)

    preferred_start = db.Column(db.DateTime, nullable=False)
    preferred_end = db.Column(db.DateTime, nullable=False)

    status = db.Column(db.String(20), default="pending")  # pending / approved / rejected
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Relationships to users
    nurse = db.relationship("User", foreign_keys=[nurse_id])
    patient = db.relationship("User", foreign_keys=[patient_id])
