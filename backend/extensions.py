from flask_sqlalchemy import SQLAlchemy
from flask_bcrypt import Bcrypt
from flask_jwt_extended import JWTManager

# Database instance used for all models and queries
db = SQLAlchemy()

# Bcrypt instance for hashing and verifying passwords
bcrypt = Bcrypt()

# JWT Manager instance for handling authentication tokens
jwt = JWTManager()
