"""
Setup script: creates and populates the 'guide_images' table in the MySQL database.

Run this ONCE before starting the app:
    python setup_guide_table.py

It will create the table if it doesn't exist and insert the 13 Kilburn
Building images.  Safe to re-run — it skips the insert if data already exists.
"""

import mysql.connector

# Same connection details as sql.py
DB_CONFIG = {
    "host": "dbhost.cs.man.ac.uk",
    "user": "h43643ar",
    "password": "WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk",
    "database": "h43643ar",
}


def setup():
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()

    # Create a NEW table for guide images (does not touch the existing 'questions' table)
    cur.execute("""
        CREATE TABLE IF NOT EXISTS guide_images (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            filename    VARCHAR(255) NOT NULL,
            description VARCHAR(255),
            floor_name  VARCHAR(50),
            difficulty  VARCHAR(50)
        )
    """)

    # Only insert if the table is empty (safe to re-run)
    cur.execute("SELECT COUNT(*) FROM guide_images")
    count = cur.fetchone()[0]

    if count == 0:
        # All 13 images: 12 from the CSV + LoungeOver found in the folder
        # Stores the FULL relative path from the project root so the frontend
        # doesn't need to know which folder images live in.
        base = "images/Kilburn Building Photos/Named Images/"
        images = [
            (base + "Staircase6_Two_Hard.jpg",       "Staircase6",    "Two", "Hard"),
            (base + "MainElevator_Two_Easy.jpg",      "MainElevator",  "Two", "Easy"),
            (base + "Plant_Two_Hard.jpg",             "Plant",         "Two", "Hard"),
            (base + "EmergExit_Two_Hard.jpg",         "EmergExit",     "Two", "Hard"),
            (base + "StaffRoom_Two_Hard.jpg",         "StaffRoom",     "Two", "Hard"),
            (base + "ChalkBoard_Two_Hard.jpg",        "ChalkBoard",    "Two", "Hard"),
            (base + "Lab2.25_Two_Easy.jpg",           "Lab2.25",       "Two", "Easy"),
            (base + "Class2.19_Two_Easy.jpg",         "Class2.19",     "Two", "Easy"),
            (base + "PrayerRoom_Two_Medium.jpg",      "PrayerRoom",    "Two", "Medium"),
            (base + "Museum_One_Easy.jpg",            "Museum",        "One", "Easy"),
            (base + "ITCorridor_One_Easy.jpg",        "ITCorridor",    "One", "Easy"),
            (base + "Theater1.4_One_Medium.jpg",      "Theater1.4",    "One", "Medium"),
            (base + "LoungeOver_One_Easy.jpg",        "LoungeOver",    "One", "Easy"),
        ]

        cur.executemany(
            "INSERT INTO guide_images (filename, description, floor_name, difficulty) "
            "VALUES (%s, %s, %s, %s)",
            images,
        )
        conn.commit()
        print(f"Inserted {len(images)} images into guide_images table.")
    else:
        print(f"guide_images table already has {count} rows — skipping insert.")

    conn.close()
    print("Done.")


if __name__ == "__main__":
    setup()
