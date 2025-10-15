# from flask import Flask, request, jsonify
# from flask_cors import CORS
# from flask_pymongo import PyMongo
# from config import Config
# from models import OverlayManager
# import json
# from bson import ObjectId

# app = Flask(__name__)
# app.config.from_object(Config)
# CORS(app)

# # MongoDB setup
# mongo = PyMongo(app)
# overlay_manager = OverlayManager(mongo)

# # JSON encoder for ObjectId
# class JSONEncoder(json.JSONEncoder):
#     def default(self, obj):
#         if isinstance(obj, ObjectId):
#             return str(obj)
#         return super(JSONEncoder, self).default(obj)

# app.json_encoder = JSONEncoder

# # Routes
# @app.route('/')
# def home():
#     return jsonify({"message": "RTSP Stream App API"})

# # Overlay CRUD endpoints
# @app.route('/api/overlays', methods=['POST'])
# def create_overlay():
#     try:
#         data = request.get_json()
#         required_fields = ['name', 'type', 'content', 'position', 'size']
        
#         if not all(field in data for field in required_fields):
#             return jsonify({"error": "Missing required fields"}), 400
        
#         overlay_id = overlay_manager.create_overlay(data)
#         return jsonify({"id": overlay_id, "message": "Overlay created successfully"}), 201
    
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# @app.route('/api/overlays', methods=['GET'])
# def get_overlays():
#     try:
#         overlays = overlay_manager.get_all_overlays()
#         return jsonify(overlays), 200
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# @app.route('/api/overlays/<overlay_id>', methods=['GET'])
# def get_overlay(overlay_id):
#     try:
#         overlay = overlay_manager.get_overlay(overlay_id)
#         if overlay:
#             return jsonify(overlay), 200
#         return jsonify({"error": "Overlay not found"}), 404
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# @app.route('/api/overlays/<overlay_id>', methods=['PUT'])
# def update_overlay(overlay_id):
#     try:
#         data = request.get_json()
#         success = overlay_manager.update_overlay(overlay_id, data)
#         if success:
#             return jsonify({"message": "Overlay updated successfully"}), 200
#         return jsonify({"error": "Overlay not found"}), 404
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# @app.route('/api/overlays/<overlay_id>', methods=['DELETE'])
# def delete_overlay(overlay_id):
#     try:
#         success = overlay_manager.delete_overlay(overlay_id)
#         if success:
#             return jsonify({"message": "Overlay deleted successfully"}), 200
#         return jsonify({"error": "Overlay not found"}), 404
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# # RTSP stream endpoint
# @app.route('/api/stream-info', methods=['POST'])
# def set_stream_info():
#     try:
#         data = request.get_json()
#         rtsp_url = data.get('rtsp_url')
        
#         if not rtsp_url:
#             return jsonify({"error": "RTSP URL is required"}), 400
        
#         # In a real application, you might process the RTSP stream here
#         # For this demo, we'll just store it
#         mongo.db.stream_settings.update_one(
#             {'_id': 'current_stream'},
#             {'$set': {'rtsp_url': rtsp_url, 'updated_at': datetime.utcnow()}},
#             upsert=True
#         )
        
#         return jsonify({"message": "Stream URL set successfully"}), 200
#     except Exception as e:
#         return jsonify({"error": str(e)}), 500

# if __name__ == '__main__':
#     app.run(debug=True, port=5000)
















































from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_pymongo import PyMongo
from config import Config
import json
from bson import ObjectId
from datetime import datetime
import time

app = Flask(__name__)
app.config.from_object(Config)
CORS(app)

# Initialize MongoDB
mongo = PyMongo(app)

# Test database connection
try:
    # Test the connection by listing database names
    mongo.cx.server_info()
    print("✅ MongoDB connected successfully!")
except Exception as e:
    print(f"❌ MongoDB connection failed: {e}")
    print("Please make sure MongoDB is running and the connection string is correct.")

# Simple Overlay Manager without separate models file
class OverlayManager:
    def __init__(self, mongo):
        self.mongo = mongo
        # Wait a bit for connection to establish
        time.sleep(1)
        try:
            self.overlays = mongo.db.overlays
            print("✅ Overlays collection initialized!")
        except Exception as e:
            print(f"❌ Error initializing overlays collection: {e}")
            raise e
    
    def create_overlay(self, data):
        overlay_data = {
            'name': data['name'],
            'type': data['type'],
            'content': data['content'],
            'position': data['position'],
            'size': data['size'],
            'created_at': datetime.utcnow(),
            'updated_at': datetime.utcnow()
        }
        result = self.overlays.insert_one(overlay_data)
        return str(result.inserted_id)
    
    def get_all_overlays(self):
        return list(self.overlays.find())
    
    def get_overlay(self, overlay_id):
        return self.overlays.find_one({'_id': ObjectId(overlay_id)})
    
    def update_overlay(self, overlay_id, data):
        data['updated_at'] = datetime.utcnow()
        result = self.overlays.update_one(
            {'_id': ObjectId(overlay_id)},
            {'$set': data}
        )
        return result.modified_count > 0
    
    def delete_overlay(self, overlay_id):
        result = self.overlays.delete_one({'_id': ObjectId(overlay_id)})
        return result.deleted_count > 0

# Initialize OverlayManager with error handling
try:
    overlay_manager = OverlayManager(mongo)
except Exception as e:
    print(f"❌ Failed to initialize OverlayManager: {e}")
    overlay_manager = None

# JSON encoder for ObjectId
class JSONEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, ObjectId):
            return str(obj)
        return super(JSONEncoder, self).default(obj)

app.json_encoder = JSONEncoder

# Routes
@app.route('/')
def home():
    return jsonify({
        "message": "RTSP Stream App API", 
        "database_status": "connected" if mongo.cx else "disconnected"
    })

@app.route('/api/health')
def health_check():
    try:
        # Test database connection
        mongo.cx.server_info()
        db_status = "connected"
    except:
        db_status = "disconnected"
    
    return jsonify({
        "status": "ok",
        "database": db_status,
        "timestamp": datetime.utcnow().isoformat()
    })

# Overlay CRUD endpoints
@app.route('/api/overlays', methods=['POST'])
def create_overlay():
    if not overlay_manager:
        return jsonify({"error": "Database not available"}), 503
    
    try:
        data = request.get_json()
        required_fields = ['name', 'type', 'content', 'position', 'size']
        
        if not all(field in data for field in required_fields):
            return jsonify({"error": "Missing required fields"}), 400
        
        overlay_id = overlay_manager.create_overlay(data)
        return jsonify({"id": overlay_id, "message": "Overlay created successfully"}), 201
    
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/overlays', methods=['GET'])
def get_overlays():
    if not overlay_manager:
        return jsonify({"error": "Database not available"}), 503
    
    try:
        overlays = overlay_manager.get_all_overlays()
        return jsonify(overlays), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['GET'])
def get_overlay(overlay_id):
    if not overlay_manager:
        return jsonify({"error": "Database not available"}), 503
    
    try:
        overlay = overlay_manager.get_overlay(overlay_id)
        if overlay:
            return jsonify(overlay), 200
        return jsonify({"error": "Overlay not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['PUT'])
def update_overlay(overlay_id):
    if not overlay_manager:
        return jsonify({"error": "Database not available"}), 503
    
    try:
        data = request.get_json()
        success = overlay_manager.update_overlay(overlay_id, data)
        if success:
            return jsonify({"message": "Overlay updated successfully"}), 200
        return jsonify({"error": "Overlay not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/overlays/<overlay_id>', methods=['DELETE'])
def delete_overlay(overlay_id):
    if not overlay_manager:
        return jsonify({"error": "Database not available"}), 503
    
    try:
        success = overlay_manager.delete_overlay(overlay_id)
        if success:
            return jsonify({"message": "Overlay deleted successfully"}), 200
        return jsonify({"error": "Overlay not found"}), 404
    except Exception as e:
        return jsonify({"error": str(e)}), 500

# RTSP stream endpoint
@app.route('/api/stream-info', methods=['POST'])
def set_stream_info():
    try:
        data = request.get_json()
        rtsp_url = data.get('rtsp_url')
        
        if not rtsp_url:
            return jsonify({"error": "RTSP URL is required"}), 400
        
        # Store stream settings in database
        mongo.db.stream_settings.update_one(
            {'_id': 'current_stream'},
            {'$set': {'rtsp_url': rtsp_url, 'updated_at': datetime.utcnow()}},
            upsert=True
        )
        
        return jsonify({"message": "Stream URL set successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/stream-info', methods=['GET'])
def get_stream_info():
    try:
        stream_settings = mongo.db.stream_settings.find_one({'_id': 'current_stream'})
        if stream_settings:
            return jsonify({'rtsp_url': stream_settings.get('rtsp_url', '')}), 200
        return jsonify({'rtsp_url': ''}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == '__main__':
    print("🚀 Starting RTSP Stream App Backend...")
    print(f"📊 MongoDB URI: {app.config['MONGO_URI']}")
    app.run(debug=True, port=5000)