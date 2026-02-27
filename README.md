# Kilburn Klues

Live site: https://web.cs.manchester.ac.uk/z79733my/kilburnklues/

## How it works

- The site is hosted as static files on the uni web server
- Image data (filenames, floor, difficulty) is stored in a MySQL database on `dbhost.cs.man.ac.uk`
- A small PHP script (`api/guide_images.php`) queries the database and returns JSON
- The Guide page (`guide_home.html`) fetches that JSON and builds the image carousel
- **No manual process to run** — the uni server handles PHP automatically

## Adding new images

1. Put the image file in the project (e.g. `images/Kilburn Building Photos/Named Images/NewPhoto.jpg`)
2. Insert a row into the database:
   ```sql
   INSERT INTO guide_images (filename, description, floor_name, difficulty)
   VALUES ('images/Kilburn Building Photos/Named Images/NewPhoto.jpg', 'NewPhoto', 'Two', 'Easy');
   ```
3. Push both changes — the image appears in the carousel on next page load

## Local development

```bash
# One-time setup
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python setup_guide_table.py   # populates the database (must be on uni network)

# Run locally
python app.py
# Open http://localhost:5001
```

`app.py` is a Flask server used for **local development only**. On the uni web server, the PHP endpoint is used instead — no Python process needed.

## Project structure

```
index.html                  ← Landing page
guide_home.html             ← Image guide (carousel, fetches from DB)
game_home.html              ← Quiz/game page
login.html                  ← Login page
stylesheet.css              ← Shared styles
app.py                      ← Flask server (local dev only)
setup_guide_table.py        ← One-time DB setup script
requirements.txt            ← Python dependencies
api/
  guide_images.php          ← PHP endpoint (used on uni server)
images/
  Kilburn Building Photos/
    Named Images/           ← Named + categorised photos
    2nd and 3rd Floor/      ← Raw photos (not yet in DB)
sql.py                      ← Original DB test script
indoor_geoguessergame.sql   ← Quiz questions table schema
KilburnClue/
  database/
    schema.sql              ← SQLite schema (geo.challenge + leaderboards)
    init_db.py              ← SQLite init script
```