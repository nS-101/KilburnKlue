-- Add map question support to quiz_questions
-- Run this once against the 2025_comp10120_x16 database

ALTER TABLE quiz_questions
    ADD COLUMN question_type  ENUM('mcq', 'map') NOT NULL DEFAULT 'mcq',
    ADD COLUMN correct_x      DECIMAL(6, 3)       NULL COMMENT 'Correct click X as % of floor plan image width  (0–100)',
    ADD COLUMN correct_y      DECIMAL(6, 3)       NULL COMMENT 'Correct click Y as % of floor plan image height (0–100)',
    ADD COLUMN floorplan_url  VARCHAR(255)         NULL COMMENT 'Floor plan image shown for map questions (e.g. kilburn_floor2.jpg)';

-- The image_url column continues to hold the location photo shown at the top.
-- floorplan_url holds the floor plan image the user clicks on.
--
-- Example:
-- INSERT INTO quiz_questions (image_url, question, score, question_type, correct_x, correct_y, floorplan_url)
-- VALUES ('kilburn_reception_photo.jpg',
--         'Click where the Kilburn Building reception is on the floor plan.',
--         10, 'map', 42.5, 67.0, 'kilburn_floor1.jpg');

