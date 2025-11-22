from flask import Flask, jsonify
from flask_cors import CORS
from extensions import db, bcrypt, jwt
from models import User  # Ensures models/tables are registered
from routes.auth import auth_bp
from routes.nurses import nurses_bp
from routes.availability import availability_bp
from routes.bookings import bookings_bp


def create_app():
    """
    Application factory function for creating and configuring the Flask app.
    """
    app = Flask(__name__)

    # Application configuration
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///hire_a_nurse.db"  # Database file
    app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False                  # Disable unnecessary overhead
    app.config["JWT_SECRET_KEY"] = "change-this-secret"                   # Secret for JWT token signing

    # Enable Cross-Origin Resource Sharing
    CORS(app)

    # Initialize extensions with the app
    db.init_app(app)
    bcrypt.init_app(app)
    jwt.init_app(app)
    
    # Register all route blueprints
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(nurses_bp, url_prefix="/api/nurses")
    app.register_blueprint(availability_bp, url_prefix="/api/availability")
    app.register_blueprint(bookings_bp, url_prefix="/api/bookings")

    @app.get("/api/health")
    def health_check():
        """
        Simple health endpoint to verify the server is running.
        """
        return jsonify({
            "status": "ok",
            "message": "Hire a Nurse API is running"
        })

    # Create all database tables when the app starts
    with app.app_context():
        db.create_all()

    return app


# Create the Flask application instance
app = create_app()

# Run the application in debug mode if executed directly
if __name__ == "__main__":
    app.run(debug=True)
