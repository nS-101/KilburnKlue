from flask import Flask, render_template, request, jsonify, session, send_from_directory
import mysql.connector
import random
import os

app = Flask(__name__)
app.secret_key = os.urandom(24)

# Database configuration
DB_CONFIG = {
    'host': 'dbhost.cs.man.ac.uk',
    'user': 'h43643ar',
    'password': 'WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk',  # Should think of a better way to input MySQL password. (maybe a .env)
    'database': '2025_comp10120_x16'
}

def get_db_connection():
    """Create and return a database connection."""
    return mysql.connector.connect(**DB_CONFIG)

def get_all_questions():
    """Fetch all questions from the database."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM quiz_questions")
    questions = cursor.fetchall()
    cursor.close()
    conn.close()
    return questions

def get_question_by_id(question_id):
    """Fetch a specific question by ID."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM quiz_questions WHERE id = %s", (question_id,))
    question = cursor.fetchone()
    cursor.close()
    conn.close()
    return question

@app.route('/')
def home():
    """Render the home page."""
    return render_template('index.html')

@app.route('/start_game')
def start_game():
    """Start a new game session."""
    questions = get_all_questions()
    if not questions:
        return jsonify({'error': 'No questions available'}), 404
    
    # Shuffle questions for randomness
    random.shuffle(questions)
    
    # Store game state in session
    session['question_ids'] = [q['id'] for q in questions]
    session['current_index'] = 0
    session['score'] = 0
    session['total_questions'] = len(questions)
    
    return render_template('game.html', total=len(questions))

@app.route('/get_question')
def get_question():
    """Get the current question for the game."""
    if 'question_ids' not in session:
        return jsonify({'error': 'No active game'}), 400
    
    current_index = session.get('current_index', 0)
    question_ids = session.get('question_ids', [])
    
    if current_index >= len(question_ids):
        return jsonify({'game_over': True, 'score': session.get('score', 0)})
    
    question = get_question_by_id(question_ids[current_index])
    if not question:
        return jsonify({'error': 'Question not found'}), 404
    
    # Return question without the correct answer
    return jsonify({
        'question_number': current_index + 1,
        'total_questions': session.get('total_questions', 0),
        'id': question['id'],
        'image_url': question['image_url'],
        'question': question['question'],
        'options': {
            'A': question['option_a'],
            'B': question['option_b'],
            'C': question['option_c'],
            'D': question['option_d']
        }
    })

@app.route('/submit_answer', methods=['POST'])
def submit_answer():
    """Submit an answer and check if it's correct."""
    if 'question_ids' not in session:
        return jsonify({'error': 'No active game'}), 400
    
    data = request.get_json()
    user_answer = data.get('answer', '').upper()
    
    current_index = session.get('current_index', 0)
    question_ids = session.get('question_ids', [])
    
    if current_index >= len(question_ids):
        return jsonify({'error': 'Game already finished'}), 400
    
    question = get_question_by_id(question_ids[current_index])
    correct_answer = question['correct_answer'].upper()
    
    is_correct = user_answer == correct_answer
    if is_correct:
        session['score'] = session.get('score', 0) + 1
    
    # Move to next question
    session['current_index'] = current_index + 1
    
    # Check if game is over
    game_over = session['current_index'] >= len(question_ids)
    
    return jsonify({
        'correct': is_correct,
        'correct_answer': correct_answer,
        'score': session.get('score', 0),
        'game_over': game_over,
        'total_questions': session.get('total_questions', 0)
    })

@app.route('/game_results')
def game_results():
    """Show final game results."""
    score = session.get('score', 0)
    total = session.get('total_questions', 0)
    
    # Clear game session
    session.pop('question_ids', None)
    session.pop('current_index', None)
    session.pop('score', None)
    session.pop('total_questions', None)
    
    return render_template('results.html', score=score, total=total)

@app.route('/images/<path:filename>')
def serve_image(filename):
    """Serve images from the images folder."""
    return send_from_directory('images', filename)

@app.route("/guide")
def guide():
    return render_template('guide.html')
    
if __name__ == '__main__':
    app.run(debug=True)
