<?php
/*
 * API endpoint: returns guide image data from the MySQL database as JSON.
 *
 * The uni web server (web.cs.manchester.ac.uk) runs PHP natively,
 * so this works without needing Flask or any Python process running.
 *
 * URL: https://web.cs.manchester.ac.uk/z79733my/kilburnklues/api/guide_images.php
 */

header('Content-Type: application/json');

$host     = 'dbhost.cs.man.ac.uk';
$user     = 'h43643ar';
$password = 'WpPz0K7ypAN254xVrWXfTcrSXf9r0ZzNHVgb1aznLAk';
$database = 'h43643ar';

$conn = new mysqli($host, $user, $password, $database);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

$result = $conn->query('SELECT filename, description, floor_name, difficulty FROM guide_images ORDER BY id');

$images = [];
while ($row = $result->fetch_assoc()) {
    $images[] = $row;
}

$conn->close();

echo json_encode($images);
