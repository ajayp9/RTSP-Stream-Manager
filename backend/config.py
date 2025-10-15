import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    MONGO_URI = os.getenv('MONGO_URI')
    SECRET_KEY = os.getenv('SECRET_KEY', 'dev-secret-key')
    
    # Validate that MONGO_URI is set
    if not MONGO_URI:
        raise ValueError("No MONGO_URI set for Flask application")