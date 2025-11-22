from flask import Blueprint, request, jsonify
from extensions import db
from models import User
from flask_jwt_extended import create_access_token

# Blueprint for authentication-related routes
auth_bp = Blueprint("auth", __name__)


@auth_bp.post("/register")
def register():
    """
    Register a new user (patient or nurse).
    """
    data = request.get_json() or {}

    # Extract required fields from request
    full_name = data.get("full_name")
    email = data.get("email")
    password = data.get("password")
    role = data.get("role")

    # Validate that all required fields are present
    if not all([full_name, email, password, role]):
        return jsonify({"message": "Missing fields"}), 400

    # Ensure role is one of the allowed values
    if role not in ["patient", "nurse"]:
        return jsonify({"message": "Invalid role"}), 400

    # Check if the email is already registered
    if User.query.filter_by(email=email).first():
        return jsonify({"message": "Email already exists"}), 400

    # Create a new user instance
    user = User(full_name=full_name, email=email, role=role)
    
    # Hash and store the user's password
    user.set_password(password)

    # Save the new user to the database
    db.session.add(user)
    db.session.commit()

    return jsonify({"message": "User registered successfully", "role": user.role}), 201


@auth_bp.post("/login")
def login():
    """
    Log in an existing user and return a JWT access token.
    """
    data = request.get_json() or {}

    # Extract login credentials
    email = data.get("email")
    password = data.get("password")

    # Validate required fields
    if not email or not password:
        return jsonify({"message": "Email and password required"}), 400

    # Look up the user by email
    user = User.query.filter_by(email=email).first()

    # Validate email and password
    if not user or not user.check_password(password):
        return jsonify({"message": "Invalid credentials"}), 401

    # Create a JWT token for the authenticated user
    access_token = create_access_token(identity=str(user.id))

    # Respond with the access token and user data
    return jsonify({
        "access_token": access_token,
        "user": {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "role": user.role
        }
    }), 200
