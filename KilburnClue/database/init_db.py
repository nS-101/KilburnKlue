import sqlite3
import os

DB_FILE = 'kilburnclue.db'
SQL_FILE = 'schema.sql'

def init_database():
    if not os.path.exists(DB_FILE):
        print("Creating Database")
        conn = sqlite3.connect(DB_FILE)
        
        with open(SQL_FILE, 'r') as f:
            sql_script = f.read()
        
        conn.executescript(sql_script)
        conn.close()
        print("Database creat successfully")
    else:
        print("Database is already existed")

if __name__ == '__main__':
    init_database()