"""
Early Access API Server
Flask backend for email subscription with SQLite storage
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
import re
import os

app = Flask(__name__)
CORS(app)

# Database path
DB_PATH = os.path.join(os.path.dirname(__file__), '..', 'data', 'emails.db')


def init_db():
    """Initialize the SQLite database"""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS subscribers (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            email TEXT UNIQUE NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    
    conn.commit()
    conn.close()


def is_valid_email(email):
    """Validate email format"""
    pattern = r'^[^\s@]+@[^\s@]+\.[^\s@]+$'
    return bool(re.match(pattern, email))


@app.route('/api/subscribe', methods=['POST'])
def subscribe():
    """Handle email subscription"""
    try:
        data = request.get_json()
        
        if not data or 'email' not in data:
            return jsonify({
                'success': False,
                'message': 'Email is required'
            }), 400
        
        email = data['email'].strip().lower()
        
        # Validate email format
        if not is_valid_email(email):
            return jsonify({
                'success': False,
                'message': 'Please enter a valid email'
            }), 400
        
        # Store email in database
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        try:
            cursor.execute('INSERT INTO subscribers (email) VALUES (?)', (email,))
            conn.commit()
            
            return jsonify({
                'success': True,
                'message': "Thanks! You're on the waitlist."
            }), 201
            
        except sqlite3.IntegrityError:
            # Email already exists
            return jsonify({
                'success': False,
                'message': 'This email is already subscribed'
            }), 409
            
        finally:
            conn.close()
            
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Something went wrong. Please try again.'
        }), 500


@app.route('/api/subscribers', methods=['GET'])
def get_subscribers():
    """Get list of subscribers (admin endpoint)"""
    try:
        conn = sqlite3.connect(DB_PATH)
        cursor = conn.cursor()
        
        cursor.execute('SELECT email, created_at FROM subscribers ORDER BY created_at DESC')
        rows = cursor.fetchall()
        
        conn.close()
        
        return jsonify({
            'success': True,
            'count': len(rows),
            'subscribers': [{'email': row[0], 'created_at': row[1]} for row in rows]
        })
        
    except Exception as e:
        return jsonify({
            'success': False,
            'message': 'Failed to fetch subscribers'
        }), 500


@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({'status': 'ok'})


if __name__ == '__main__':
    init_db()
    print("Starting Early Access API Server...")
    print("Endpoints:")
    print("  POST /api/subscribe - Subscribe an email")
    print("  GET  /api/subscribers - List all subscribers")
    print("  GET  /api/health - Health check")
    app.run(host='0.0.0.0', port=5000, debug=True)
