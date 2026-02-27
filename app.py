"""
Minimal Flask server for Kilburn Klues.

Serves all the existing HTML/CSS/image files AND provides one API endpoint
that returns guide image data from the MySQL database.

Start with:
    python app.py

Then open http://localhost:5000 in your browser.
"""

from flask import Flask, jsonify, send_from_directory
import mysql.connector
import os

app = Flask(__name__)

# Same connection details as sql.py
DB_CONFIG = {
    "host": "dbhost.cs.man.ac.uk",
    "user": "h43643ar",
    "password": "WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk",
    "database": "h43643ar",
}

# Root of the project (where index.html, guide_home.html etc. live)
PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))


# ── API endpoint ──────────────────────────────────────────────────────────────

@app.route("/api/guide-images")
def guide_images():
    """Return all rows from the guide_images table as JSON."""
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cur = conn.cursor(dictionary=True)
        cur.execute(
            "SELECT filename, description, floor_name, difficulty "
            "FROM guide_images ORDER BY id"
        )
        rows = cur.fetchall()
        conn.close()
        return jsonify(rows)
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# ── Serve static files (HTML, CSS, images) ────────────────────────────────────

@app.route("/")
def index():
    return send_from_directory(PROJECT_DIR, "index.html")


@app.route("/<path:filepath>")
def static_files(filepath):
    return send_from_directory(PROJECT_DIR, filepath)


# ── Run ───────────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    print("Starting Kilburn Klues server at http://localhost:5001")
    app.run(debug=True, port=5001)
