BEGIN TRANSACTION;
CREATE TABLE IF NOT EXISTS "geo.challenge" (
	"id"	INTEGER,
	"image_path"	TEXT NOT NULL,
	"floor_level"	INTEGER,
	"difficulty"	TEXT,
	"correct_answer"	TEXT,
	"wrong_opt1"	TEXT,
	"wrong_opt2"	TEXT,
	"wrong_opt3"	TEXT,
	"points"	INTEGER,
	PRIMARY KEY("id" AUTOINCREMENT)
);
CREATE TABLE IF NOT EXISTS "leaderboards" (
	"id"	INTEGER,
	"player_name"	TEXT NOT NULL,
	"score"	INTEGER,
	"play_time"	TEXT,
	PRIMARY KEY("id" AUTOINCREMENT)
);
INSERT INTO "leaderboards" VALUES (1,'KilburnMaster',100,'2026-2-06 14:00');
INSERT INTO "leaderboards" VALUES (2,'NobStudent',20,'2026-2-06 14:05');
COMMIT;
