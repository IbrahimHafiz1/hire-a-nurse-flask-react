from flask import Blueprint, jsonify, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from extensions import db
from models import User, NurseProfile

# Blueprint for nurse-related routes (listing nurses and managing nurse profiles)
nurses_bp = Blueprint("nurses", __name__, url_prefix="/api/nurses")


@nurses_bp.get("/")
def list_nurses():
    """
    Return a list of all users with the 'nurse' role, including basic profile info.
    """
    # Fetch all users who are nurses
    nurses = User.query.filter_by(role="nurse").all()

    result = []
    for n in nurses:
        profile = n.nurse_profile
        result.append({
            "id": n.id,
            "full_name": n.full_name,
            "email": n.email,
            "profile": {
                "id": profile.id if profile else None,
                "qualifications": profile.qualifications if profile else None,
                "location": profile.location if profile else None,
                "services": profile.services if profile else None,
                "consultation_modes": profile.consultation_modes if profile else None,
            }
        })

    return jsonify(result)


@nurses_bp.get("/me")
@jwt_required()
def get_my_profile():
    """
    Get the authenticated nurse's profile details.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    # Ensure the user exists and is a nurse
    user = User.query.get(user_id)
    if not user or user.role != "nurse":
        return jsonify({"message": "Not a nurse account"}), 403

    # Get linked nurse profile
    profile = user.nurse_profile
    if not profile:
        return jsonify({"message": "No profile yet"}), 404

    return jsonify({
        "id": profile.id,
        "full_name": user.full_name,
        "email": user.email,
        "qualifications": profile.qualifications,
        "bio": profile.bio,
        "location": profile.location,
        "services": profile.services,
        "consultation_modes": profile.consultation_modes,
    })


@nurses_bp.post("/me")
@jwt_required()
def create_or_update_my_profile():
    """
    Create or update the authenticated nurse's profile.
    """
    identity = get_jwt_identity()
    user_id = int(identity)

    # Ensure the user exists and is a nurse
    user = User.query.get(user_id)
    if not user or user.role != "nurse":
        return jsonify({"message": "Not a nurse account"}), 403

    # Parse incoming JSON data
    data = request.get_json() or {}

    # Use existing profile if present, otherwise create a new one
    profile = user.nurse_profile
    if not profile:
        profile = NurseProfile(user_id=user.id)

    # Update profile fields, keeping existing values if keys are missing
    profile.qualifications = data.get("qualifications", profile.qualifications)
    profile.bio = data.get("bio", profile.bio)
    profile.location = data.get("location", profile.location)
    profile.services = data.get("services", profile.services)
    profile.consultation_modes = data.get("consultation_modes", profile.consultation_modes)

    db.session.add(profile)
    db.session.commit()

    return jsonify({"message": "Profile saved"}), 200
