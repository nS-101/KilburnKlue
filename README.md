# Kilburn Klues

A location-based guessing game built with Flask where players identify locations from images.

**Live Demo:** https://web.cs.manchester.ac.uk/z79733my/kilburnklues/

## Setup

### Prerequisites
- Python 3.x
- MySQL/MariaDB server
- Flask and mysql-connector-python

### Installation

1. Install dependencies:
```bash
pip install flask mysql-connector-python
```

2. Set up the database:
   - Create a MySQL database named `indoor_geoguessergame`
   - Import the SQL file: `database/indoor_geoguessergame.sql`

3. Configure database connection in `app.py`:
```python
DB_CONFIG = {
    'host': '127.0.0.1',
    'user': 'root',
    'password': 'your_password',  # Update this
    'database': 'indoor_geoguessergame'
}
```

4. Run the application:
```bash
python app.py or python3 app.py
```

5. Open http://localhost:5000 in your browser

## Project Structure

```
kilburn-klues/
├── app.py                 # Flask application
├── templates/
│   ├── index.html         # Home page
│   ├── game.html          # Game page
│   └── results.html       # Results page
├── static/
│   └── stylesheet.css     # Styles
└── database/
    └── indoor_geoguessergame.sql  # Database schema
```

## Database Schema

The `questions` table structure:
| Field          | Type         | Description           |
|----------------|--------------|----------------------|
| id             | int          | Primary key          |
| image_url      | varchar(500) | URL to location image|
| question       | varchar(255) | Question text        |
| option_a       | varchar(100) | Answer option A      |
| option_b       | varchar(100) | Answer option B      |
| option_c       | varchar(100) | Answer option C      |
| option_d       | varchar(100) | Answer option D      |
| correct_answer | char(1)      | Correct option (A-D) |
