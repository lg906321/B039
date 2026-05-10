import os
from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
CORS(app)

MONGODB_URI = os.getenv('MONGODB_URI', 'mongodb://localhost:27017/')
DATABASE_NAME = os.getenv('DATABASE_NAME', 'game_db')

client = MongoClient(MONGODB_URI)
db = client[DATABASE_NAME]
characters_collection = db['characters']

@app.route('/api/character', methods=['POST'])
def create_character():
    data = request.get_json()
    
    if not data or 'player_id' not in data or 'name' not in data or 'level' not in data:
        return jsonify({'error': 'Missing required fields: player_id, name, level'}), 400
    
    player_id = data['player_id']
    name = data['name']
    level = data['level']
    
    if not isinstance(level, int) or level < 1:
        return jsonify({'error': 'Level must be a positive integer'}), 400
    
    existing = characters_collection.find_one({'player_id': player_id})
    if existing:
        return jsonify({'error': 'Character already exists for this player'}), 400
    
    base_attack = 10 + (level - 1) * 5
    base_defense = 5 + (level - 1) * 3
    
    character = {
        'player_id': player_id,
        'name': name,
        'level': level,
        'base_attack': base_attack,
        'base_defense': base_defense
    }
    
    result = characters_collection.insert_one(character)
    
    return jsonify({
        'message': 'Character created successfully',
        'character': {
            'player_id': player_id,
            'name': name,
            'level': level,
            'base_attack': base_attack,
            'base_defense': base_defense
        }
    }), 201

@app.route('/api/character/<player_id>', methods=['GET'])
def get_character(player_id):
    character = characters_collection.find_one({'player_id': player_id}, {'_id': 0})
    
    if not character:
        return jsonify({'error': 'Character not found'}), 404
    
    return jsonify(character), 200

if __name__ == '__main__':
    print(f'Connected to MongoDB: {MONGODB_URI}')
    print(f'Database: {DATABASE_NAME}')
    app.run(debug=True, port=5000)
