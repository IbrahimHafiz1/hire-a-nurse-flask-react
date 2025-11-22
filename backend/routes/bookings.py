from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, AvailabilitySlot, Booking

# Blueprint handling all booking-related routes
bookings_bp = Blueprint("bookings", __name__, url_prefix="/api/bookings")


@bookings_bp.post("/")
@jwt_required()
def create_booking():
    """
    Create a booking for a given slot and nurse.
    Only patients are allowed to create bookings.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    # Ensure the authenticated user is a patient
    patient = User.query.get(user_id)
    if not patient or patient.role != "patient":
        return jsonify({"message": "Only patients can book"}), 403

    # Read request body data
    data = request.get_json() or {}
    slot_id = data.get("slot_id")
    nurse_id = data.get("nurse_id")
    note = data.get("note")  # optional, reserved for future use

    # Basic validation of required fields
    if not slot_id or not nurse_id:
        return jsonify({"message": "slot_id and nurse_id are required"}), 400

    # Ensure the slot exists
    slot = AvailabilitySlot.query.get(slot_id)
    if not slot:
        return jsonify({"message": "Slot not found"}), 404

    # Ensure the nurse exists and is actually a nurse
    nurse = User.query.get(nurse_id)
    if not nurse or nurse.role != "nurse":
        return jsonify({"message": "Nurse not found"}), 404

    # Verify that the slot is owned by the given nurse
    if slot.nurse_profile_id != nurse.nurse_profile.id:
        return jsonify({"message": "Slot does not belong to that nurse"}), 400

    # Prevent double-booking of the same slot
    if slot.is_booked:
        return jsonify({"message": "Slot already booked"}), 400

    # Create a new booking in pending state
    booking = Booking(
        nurse_id=nurse.id,
        patient_id=patient.id,
        slot_id=slot.id,
        status="pending"
    )

    # Mark slot as booked
    slot.is_booked = True

    db.session.add(booking)
    db.session.commit()

    return jsonify({
        "message": "Booking created",
        "booking": {
            "id": booking.id,
            "nurse_id": booking.nurse_id,
            "patient_id": booking.patient_id,
            "slot_id": booking.slot_id,
            "status": booking.status,
        }
    }), 201


@bookings_bp.get("/me")
@jwt_required()
def my_bookings():
    """
    Get all bookings for the authenticated user (as a patient).
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    user = User.query.get(user_id)
    if not user:
        return jsonify({"message": "User not found"}), 404

    # Fetch bookings where this user is the patient
    bookings = Booking.query.filter_by(patient_id=user.id).all()

    result = []
    for b in bookings:
        result.append({
            "id": b.id,
            "nurse_id": b.nurse_id,
            "patient_id": b.patient_id,
            "slot_id": b.slot_id,
            "status": b.status,
            "start_time": b.slot.start_time.isoformat() if b.slot else None,
            "end_time": b.slot.end_time.isoformat() if b.slot else None,
        })

    return jsonify(result)


@bookings_bp.get("/as-nurse")
@jwt_required()
def nurse_bookings():
    """
    Get all bookings where the authenticated user is the nurse.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    nurse = User.query.get(user_id)
    if not nurse or nurse.role != "nurse":
        return jsonify({"message": "Only nurses can view these bookings"}), 403

    # Fetch bookings assigned to this nurse
    bookings = Booking.query.filter_by(nurse_id=nurse.id).all()

    result = []
    for b in bookings:
        result.append({
            "id": b.id,
            "patient_id": b.patient_id,
            "slot_id": b.slot_id,
            "status": b.status,
            "start_time": b.slot.start_time.isoformat() if b.slot else None,
            "end_time": b.slot.end_time.isoformat() if b.slot else None,
        })

    return jsonify(result)


@bookings_bp.get("/nurse/me")
@jwt_required()
def my_nurse_bookings():
    """
    Return bookings where the authenticated user is the nurse.
    Includes patient and slot details, ordered by most recent.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "nurse":
        return jsonify({"message": "Not a nurse account"}), 403

    bookings = (
        Booking.query
        .filter_by(nurse_id=user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    result = []
    for b in bookings:
        slot = b.slot
        patient = b.patient
        result.append({
            "booking_id": b.id,
            "status": b.status,
            "created_at": b.created_at,
            "slot": {
                "id": slot.id,
                "start_time": slot.start_time,
                "end_time": slot.end_time,
                "mode": slot.mode,
            },
            "patient": {
                "id": patient.id,
                "full_name": patient.full_name,
                "email": patient.email,
            },
        })

    return jsonify(result), 200


@bookings_bp.get("/patient/me")
@jwt_required()
def my_patient_bookings():
    """
    Return bookings where the authenticated user is the patient.
    Includes nurse and slot details, ordered by most recent.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if not user or user.role != "patient":
        return jsonify({"message": "Not a patient account"}), 403

    bookings = (
        Booking.query
        .filter_by(patient_id=user.id)
        .order_by(Booking.created_at.desc())
        .all()
    )

    result = []
    for b in bookings:
        slot = b.slot
        nurse = b.nurse
        result.append({
            "booking_id": b.id,
            "status": b.status,
            "created_at": b.created_at,
            "slot": {
                "id": slot.id,
                "start_time": slot.start_time,
                "end_time": slot.end_time,
                "mode": slot.mode,
            },
            "nurse": {
                "id": nurse.id,
                "full_name": nurse.full_name,
                "email": nurse.email,
            },
        })

    return jsonify(result), 200


@bookings_bp.put("/update-status/<int:booking_id>")
@jwt_required()
def update_booking_status(booking_id):
    """
    Update the status of a booking (nurse side).
    Allowed statuses: pending, confirmed, completed, cancelled.
    Only the nurse who owns the booking can update it.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    # Only nurses can update booking statuses
    if not user or user.role != "nurse":
        return jsonify({"message": "Only nurses can update bookings"}), 403

    booking = Booking.query.get(booking_id)
    if not booking:
        return jsonify({"message": "Booking not found"}), 404

    # Ensure this booking belongs to the logged-in nurse
    if booking.nurse_id != user.id:
        return jsonify({"message": "You are not allowed to modify this booking"}), 403

    data = request.get_json() or {}
    new_status = data.get("status")

    allowed_statuses = {"pending", "confirmed", "completed", "cancelled"}
    if new_status not in allowed_statuses:
        return jsonify({"message": "Invalid status"}), 400

    booking.status = new_status
    db.session.commit()

    return jsonify({
        "message": "Booking status updated",
        "booking": {
            "id": booking.id,
            "status": booking.status,
            "slot_id": booking.slot_id,
            "nurse_id": booking.nurse_id,
            "patient_id": booking.patient_id,
        }
    }), 200
