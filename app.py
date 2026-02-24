import os
import random
import mysql.connector
from flask import Flask, render_template, request, session, redirect, url_for, send_from_directory

app = Flask(__name__)
app.secret_key = os.urandom(24)

# 1. Database Configuration
DB_CONFIG = {
    'host': 'dbhost.cs.man.ac.uk',
    'user': 'h43643ar',
    'password': 'WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk',
    'database': '2025_comp10120_x16'
}

# --- DATABASE HELPERS ---

def get_db_connection():
    return mysql.connector.connect(**DB_CONFIG)

def get_all_questions():
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM quiz_questions")
    questions = cursor.fetchall()
    cursor.close()
    conn.close()
    return questions

def get_question_by_id(question_id):
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM quiz_questions WHERE id = %s", (question_id,))
    question = cursor.fetchone()
    cursor.close()
    conn.close()
    return question

# --- THE TAGGING ALGORITHM ---

@app.route('/admin/sync')
def sync_tags():
    """Run this once in your browser to process the filenames into tags."""
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT id, image_url FROM quiz_questions")
    rows = cursor.fetchall()

    for row in rows:
        if row['image_url']:
            # Algorithm: "Lab2.25_Two_Easy.heic" -> ["Two", "Easy"]
            filename = row['image_url'].split('/')[-1]
            clean_name = filename.split('/')[-1].split('.')[0]
            name_parts = clean_name.split('_')
            tags = name_parts[1:]  # Skip developer ID

            for tag in tags:
                tag = tag.strip().capitalize()
                cursor.execute("INSERT IGNORE INTO labels (name) VALUES (%s)", (tag,))
                cursor.execute("SELECT id FROM labels WHERE name = %s", (tag,))
                label_id = cursor.fetchone()['id']
                cursor.execute("INSERT IGNORE INTO question_labels (question_id, label_id) VALUES (%s, %s)", 
                               (row['id'], label_id))
    conn.commit()
    cursor.close()
    conn.close()
    return "Database synced! Labels created from filenames."

# --- ROUTES ---

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/start_game')
def start_game():
    questions = get_all_questions()
    if not questions: return "No questions found!", 404
    
    random.shuffle(questions)
    session['question_ids'] = [q['id'] for q in questions]
    session['current_index'] = 0
    session['score'] = 0
    return redirect(url_for('play_game'))

@app.route('/play')
def play_game():
    if 'question_ids' not in session:
        return redirect(url_for('index'))

    idx = session.get('current_index', 0)
    ids = session.get('question_ids', [])

    if idx >= len(ids):
        return redirect(url_for('game_results'))

    question = get_question_by_id(ids[idx])
    return render_template('game.html', 
                           question=question, 
                           current_index=idx, 
                           total=len(ids), 
                           score=session.get('score'))

@app.route('/submit_answer', methods=['POST'])
def submit_answer():
    user_answer = request.form.get('answer')
    idx = session.get('current_index', 0)
    ids = session.get('question_ids', [])
    
    question = get_question_by_id(ids[idx])
    if user_answer == question['correct_answer']:
        session['score'] += 1
    
    session['current_index'] += 1
    return redirect(url_for('play_game'))

@app.route('/game_results')
def game_results():
    score = session.get('score', 0)
    total = len(session.get('question_ids', []))
    session.clear() # Reset for next time
    return render_template('results.html', score=score, total=total)

@app.route("/guide")
def guide():
    tag_filter = request.args.get('tag')
    conn = get_db_connection()
    cursor = conn.cursor(dictionary=True)
    
    cursor.execute("SELECT name FROM labels")
    tags = cursor.fetchall()

    if tag_filter:
        cursor.execute("""
            SELECT q.* FROM quiz_questions q
            JOIN question_labels ql ON q.id = ql.question_id
            JOIN labels l ON l.id = ql.label_id
            WHERE l.name = %s
        """, (tag_filter,))
    else:
        cursor.execute("SELECT * FROM quiz_questions")
        
    questions = cursor.fetchall()
    cursor.close()
    conn.close()
    return render_template('guide.html', questions=questions, tags=tags)

@app.route('/images/<path:filename>')
def serve_image(filename):
    # This takes "images/KilburnPhotos/namedImages/pic.jpg" 
    # and turns it into just "pic.jpg"
    just_the_file = os.path.basename(filename)
    
    # Now Flask looks in static/images/pic.jpg
    return send_from_directory('static/images', just_the_file)
if __name__ == '__main__':
    app.run(debug=True)


