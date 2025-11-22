from datetime import datetime
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, NurseProfile, AvailabilitySlot, Booking, SlotRequest

# Blueprint for availability and booking features
availability_bp = Blueprint("availability", __name__, url_prefix="/api/availability")


@availability_bp.post("/me")
@jwt_required()
def add_slot_for_me():
    """
    Allow a nurse to add their own availability slot.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    # Ensure the logged-in user is a nurse
    user = User.query.get(user_id)
    if not user or user.role != "nurse":
        return jsonify({"message": "Not a nurse account"}), 403

    profile = user.nurse_profile
    if not profile:
        return jsonify({"message": "No nurse profile found"}), 400

    # Extract input data
    data = request.get_json() or {}
    start_time_str = data.get("start_time")
    end_time_str = data.get("end_time")
    mode = data.get("mode")  # online / in-person

    if not all([start_time_str, end_time_str, mode]):
        return jsonify({"message": "Missing fields"}), 400

    # Convert string timestamps to datetime objects
    try:
        start_time = datetime.strptime(start_time_str, "%Y-%m-%d %H:%M")
        end_time = datetime.strptime(end_time_str, "%Y-%m-%d %H:%M")
    except ValueError:
        return jsonify({"message": "Invalid datetime format, use YYYY-MM-DD HH:MM"}), 400

    # Create a new availability slot
    slot = AvailabilitySlot(
        nurse_profile_id=profile.id,
        start_time=start_time,
        end_time=end_time,
        mode=mode,
        is_booked=False,
    )

    db.session.add(slot)
    db.session.commit()

    return jsonify({"message": "Slot created", "slot_id": slot.id}), 201


@availability_bp.get("/me")
@jwt_required()
def my_slots():
    """
    Retrieve all availability slots for the logged-in nurse.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    user = User.query.get(user_id)
    if not user or user.role != "nurse":
        return jsonify({"message": "Not a nurse account"}), 403

    profile = user.nurse_profile
    if not profile:
        return jsonify({"message": "No nurse profile found"}), 400

    slots = AvailabilitySlot.query.filter_by(nurse_profile_id=profile.id).all()

    result = []
    for s in slots:
        result.append({
            "id": s.id,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "mode": s.mode,
            "is_booked": s.is_booked,
        })

    return jsonify(result)


@availability_bp.get("/nurse/<int:nurse_id>")
def slots_for_nurse(nurse_id):
    """
    Get all available (not booked) slots for a specific nurse.
    """
    nurse = User.query.get(nurse_id)
    if not nurse or nurse.role != "nurse":
        return jsonify({"message": "Nurse not found"}), 404

    profile = nurse.nurse_profile
    if not profile:
        return jsonify({"message": "Nurse has no profile"}), 404

    slots = AvailabilitySlot.query.filter_by(
        nurse_profile_id=profile.id,
        is_booked=False
    ).all()

    result = []
    for s in slots:
        result.append({
            "id": s.id,
            "start_time": s.start_time,
            "end_time": s.end_time,
            "mode": s.mode,
        })

    return jsonify(result)


@availability_bp.route("/book/<int:slot_id>", methods=["POST"])
@jwt_required()
def book_slot(slot_id):
    """
    Allow a patient to book an available slot.
    """
    current_user_id = int(get_jwt_identity())
    patient = User.query.get_or_404(current_user_id)

    # Ensure only patients can book
    if patient.role != "patient":
        return jsonify({"message": "Only patients can book slots"}), 403

    slot = AvailabilitySlot.query.get_or_404(slot_id)

    # Ensure slot is not already reserved
    if slot.is_booked:
        return jsonify({"message": "Slot already booked"}), 400

    nurse_profile = slot.nurse_profile
    if not nurse_profile:
        return jsonify({"message": "Nurse profile not found for this slot"}), 400

    nurse_user = nurse_profile.user

    # Create a booking entry
    booking = Booking(
        nurse_id=nurse_user.id,
        patient_id=patient.id,
        slot_id=slot.id,
        status="pending",
    )

    slot.is_booked = True

    db.session.add(booking)
    db.session.commit()

    return jsonify({
        "message": "Slot booked",
        "booking_id": booking.id,
        "slot_id": slot.id
    }), 201


@availability_bp.get("/my-bookings")
@jwt_required()
def my_bookings():
    """
    Return all bookings for the logged-in patient.
    """
    current_user_id = int(get_jwt_identity())
    user = User.query.get_or_404(current_user_id)

    if user.role != "patient":
        return jsonify({"message": "Only patients can view this"}), 403

    bookings = Booking.query.filter_by(patient_id=user.id).all()

    result = []
    for b in bookings:
        result.append({
            "id": b.id,
            "status": b.status,
            "created_at": b.created_at,
            "slot": {
                "id": b.slot.id,
                "start_time": b.slot.start_time,
                "end_time": b.slot.end_time,
                "mode": b.slot.mode,
            },
            "nurse": {
                "id": b.nurse.id,
                "full_name": b.nurse.full_name,
                "email": b.nurse.email,
            }
        })

    return jsonify(result)


@availability_bp.get("/my-patients")
@jwt_required()
def my_patients():
    """
    List all patients who booked the nurse's slots.
    """
    current_user_id = int(get_jwt_identity())
    user = User.query.get_or_404(current_user_id)

    if user.role != "nurse":
        return jsonify({"message": "Only nurses can view this"}), 403

    profile = user.nurse_profile
    if not profile:
        return jsonify({"message": "No nurse profile found"}), 400

    bookings = Booking.query.filter_by(nurse_id=user.id).all()

    result = []
    for b in bookings:
        result.append({
            "id": b.id,
            "status": b.status,
            "created_at": b.created_at,
            "slot": {
                "id": b.slot.id,
                "start_time": b.slot.start_time,
                "end_time": b.slot.end_time,
                "mode": b.slot.mode,
            },
            "patient": {
                "id": b.patient.id,
                "full_name": b.patient.full_name,
                "email": b.patient.email,
            }
        })

    return jsonify(result)


@availability_bp.delete("/<int:slot_id>")
@jwt_required()
def delete_slot(slot_id):
    """
    Allow a nurse to delete one of their unbooked slots.
    """
    current_user_id = int(get_jwt_identity())
    user = User.query.get(current_user_id)

    if not user or user.role != "nurse":
        return jsonify({"message": "Only nurses can delete slots"}), 403

    slot = AvailabilitySlot.query.get_or_404(slot_id)

    # Ensure the slot belongs to the logged-in nurse
    if slot.nurse_profile.user_id != user.id:
        return jsonify({"message": "Not authorized"}), 403

    # Prevent deletion of booked slots
    if slot.is_booked:
        return jsonify({"message": "Cannot delete a booked slot"}), 400

    db.session.delete(slot)
    db.session.commit()

    return jsonify({"message": "Slot deleted"}), 200


@availability_bp.post("/request")
@jwt_required()
def request_slot():
    """
    Allow a patient to request a custom slot from a nurse.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "patient":
        return jsonify({"message": "Only patients can request slots"}), 403

    data = request.get_json() or {}
    nurse_id = data.get("nurse_id")
    start_time = data.get("start_time")
    end_time = data.get("end_time")

    if not all([nurse_id, start_time, end_time]):
        return jsonify({"message": "Missing fields"}), 400

    preferred_start = datetime.strptime(start_time, "%Y-%m-%d %H:%M")
    preferred_end = datetime.strptime(end_time, "%Y-%m-%d %H:%M")

    req = SlotRequest(
        nurse_id=nurse_id,
        patient_id=user.id,
        preferred_start=preferred_start,
        preferred_end=preferred_end
    )

    db.session.add(req)
    db.session.commit()

    return jsonify({"message": "Slot request sent"}), 201


@availability_bp.get("/requests/nurse/me")
@jwt_required()
def nurse_requests():
    """
    List all slot requests sent to the logged-in nurse.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "nurse":
        return jsonify({"message": "Not nurse"}), 403

    reqs = SlotRequest.query.filter_by(nurse_id=user.id).all()

    result = []
    for r in reqs:
        result.append({
            "id": r.id,
            "patient": {
                "id": r.patient.id,
                "full_name": r.patient.full_name,
                "email": r.patient.email
            },
            "preferred_start": r.preferred_start,
            "preferred_end": r.preferred_end,
            "status": r.status
        })

    return jsonify(result), 200


@availability_bp.post("/requests/handle")
@jwt_required()
def handle_request():
    """
    Allow a nurse to approve or reject a slot request.
    Approving automatically creates a confirmed slot + booking.
    """
    user_id = int(get_jwt_identity())
    user = User.query.get(user_id)

    if user.role != "nurse":
        return jsonify({"message": "Not nurse"}), 403

    data = request.get_json()
    req_id = data.get("request_id")
    action = data.get("action")  # approve / reject

    req = SlotRequest.query.get(req_id)
    if not req:
        return jsonify({"message": "Request not found"}), 404

    # Rejecting a request
    if action == "reject":
        req.status = "rejected"
        db.session.commit()
        return jsonify({"message": "Request rejected"}), 200

    # Approving a request
    if action == "approve":
        # Create an availability slot using requested times
        slot = AvailabilitySlot(
            nurse_profile_id=user.nurse_profile.id,
            start_time=req.preferred_start,
            end_time=req.preferred_end,
            mode="in-person",
            is_booked=True
        )

        db.session.add(slot)
        db.session.commit()

        # Create a confirmed booking
        booking = Booking(
            nurse_id=user.id,
            patient_id=req.patient_id,
            slot_id=slot.id,
            status="confirmed"
        )

        req.status = "approved"

        db.session.add(booking)
        db.session.commit()

        return jsonify({"message": "Request approved"}), 200
