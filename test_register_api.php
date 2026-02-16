<?php
// test_register_api.php
require_once 'database.php';
header('Content-Type: application/json');

// Test registration directly
$test_data = [
    'action' => 'register',
    'name' => 'Test User',
    'email' => 'test_' . time() . '@example.com',
    'password' => 'password123'
];

$name = $test_data['name'];
$email = $test_data['email'];
$password = password_hash($test_data['password'], PASSWORD_DEFAULT);

$sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param("sss", $name, $email, $password);

if ($stmt->execute()) {
    echo json_encode(["success" => true, "message" => "Test registration successful"]);
} else {
    echo json_encode(["success" => false, "message" => $conn->error]);
}
?>