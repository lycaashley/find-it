<?php
// api.php
require_once 'database.php';
session_start();

header('Content-Type: application/json');

$action = $_POST['action'] ?? $_GET['action'] ?? '';

switch($action) {
    
    case 'check_session':
        // Check if user is logged in and return full user data
        if (isset($_SESSION['user_id'])) {
            // Get full user data including phone and address
            $user_id = $_SESSION['user_id'];
            $sql = "SELECT id, name, email, phone, address FROM users WHERE id = ?";
            $stmt = $conn->prepare($sql);
            $stmt->bind_param("i", $user_id);
            $stmt->execute();
            $result = $stmt->get_result();
            $user = $result->fetch_assoc();
            
            if ($user) {
                echo json_encode([
                    "logged_in" => true,
                    "user" => $user
                ]);
            } else {
                // User ID in session but not in database - clear session
                session_destroy();
                echo json_encode(["logged_in" => false]);
            }
        } else {
            echo json_encode(["logged_in" => false]);
        }
        break;
    
    case 'register':
        // Register new user
        $name = $_POST['name'];
        $email = $_POST['email'];
        $password = password_hash($_POST['password'], PASSWORD_DEFAULT);
        
        // Check if email already exists
        $check_sql = "SELECT id FROM users WHERE email = ?";
        $check_stmt = $conn->prepare($check_sql);
        $check_stmt->bind_param("s", $email);
        $check_stmt->execute();
        $check_result = $check_stmt->get_result();
        
        if ($check_result->num_rows > 0) {
            echo json_encode(["success" => false, "message" => "Email already exists"]);
            break;
        }
        
        $sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("sss", $name, $email, $password);
        
        if ($stmt->execute()) {
            $user_id = $conn->insert_id;
            $_SESSION['user_id'] = $user_id;
            $_SESSION['user_name'] = $name;
            $_SESSION['user_email'] = $email;
            
            echo json_encode(["success" => true, "message" => "Registration successful", "user_id" => $user_id]);
        } else {
            echo json_encode(["success" => false, "message" => "Registration failed: " . $conn->error]);
        }
        break;
        
    case 'login':
        // Login user
        $email = $_POST['email'];
        $password = $_POST['password'];
        
        $sql = "SELECT * FROM users WHERE email = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("s", $email);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($row = $result->fetch_assoc()) {
            if (password_verify($password, $row['password'])) {
                $_SESSION['user_id'] = $row['id'];
                $_SESSION['user_name'] = $row['name'];
                $_SESSION['user_email'] = $row['email'];
                
                echo json_encode([
                    "success" => true, 
                    "message" => "Login successful",
                    "user" => [
                        "id" => $row['id'],
                        "name" => $row['name'],
                        "email" => $row['email'],
                        "phone" => $row['phone'] ?? '',
                        "address" => $row['address'] ?? ''
                    ]
                ]);
            } else {
                echo json_encode(["success" => false, "message" => "Invalid password"]);
            }
        } else {
            echo json_encode(["success" => false, "message" => "User not found"]);
        }
        break;
        
    case 'logout':
        session_destroy();
        echo json_encode(["success" => true, "message" => "Logged out"]);
        break;
        
    case 'update_profile':
        // Update user profile
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $name = $_POST['name'] ?? '';
        $phone = $_POST['phone'] ?? '';
        $address = $_POST['address'] ?? '';
        
        $sql = "UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("sssi", $name, $phone, $address, $user_id);
        
        if ($stmt->execute()) {
            $_SESSION['user_name'] = $name;
            echo json_encode(["success" => true, "message" => "Profile updated"]);
        } else {
            echo json_encode(["success" => false, "message" => "Update failed: " . $conn->error]);
        }
        break;
        
    case 'get_user':
        // Get user profile
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $sql = "SELECT id, name, email, phone, address FROM users WHERE id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        if ($row = $result->fetch_assoc()) {
            echo json_encode(["success" => true, "user" => $row]);
        } else {
            echo json_encode(["success" => false, "message" => "User not found"]);
        }
        break;
        
    case 'report_lost':
        // Report lost item
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $item_name = $_POST['item_name'];
        $category = $_POST['category'];
        $date_lost = $_POST['date_lost'];
        $location = $_POST['location'];
        $description = $_POST['description'];
        $contact_number = $_POST['contact_number'];
        
        $sql = "INSERT INTO lost_items (user_id, item_name, category, date_lost, location, description, contact_number) 
                VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("issssss", $user_id, $item_name, $category, $date_lost, $location, $description, $contact_number);
        
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Lost item reported successfully"]);
        } else {
            echo json_encode(["success" => false, "message" => "Report failed: " . $conn->error]);
        }
        break;
        
    case 'report_found':
        // Report found item
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $item_name = $_POST['item_name'];
        $category = $_POST['category'];
        $date_found = $_POST['date_found'];
        $location = $_POST['location'];
        $description = $_POST['description'];
        $contact_number = $_POST['contact_number'];
        
        $sql = "INSERT INTO found_items (user_id, item_name, category, date_found, location, description, contact_number) 
                VALUES (?, ?, ?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("issssss", $user_id, $item_name, $category, $date_found, $location, $description, $contact_number);
        
        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Found item reported successfully"]);
        } else {
            echo json_encode(["success" => false, "message" => "Report failed: " . $conn->error]);
        }
        break;
        
    case 'get_my_lost':
        // Get user's lost items
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $sql = "SELECT * FROM lost_items WHERE user_id = ? ORDER BY created_at DESC";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
        
        echo json_encode(["success" => true, "items" => $items]);
        break;
        
    case 'get_my_found':
        // Get user's found items
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        $sql = "SELECT * FROM found_items WHERE user_id = ? ORDER BY created_at DESC";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("i", $user_id);
        $stmt->execute();
        $result = $stmt->get_result();
        
        $items = [];
        while ($row = $result->fetch_assoc()) {
            $items[] = $row;
        }
        
        echo json_encode(["success" => true, "items" => $items]);
        break;
        
    case 'get_stats':
        // Get user stats
        if (!isset($_SESSION['user_id'])) {
            echo json_encode(["success" => false, "message" => "Not logged in"]);
            break;
        }
        
        $user_id = $_SESSION['user_id'];
        
        $lost_sql = "SELECT COUNT(*) as count FROM lost_items WHERE user_id = ?";
        $lost_stmt = $conn->prepare($lost_sql);
        $lost_stmt->bind_param("i", $user_id);
        $lost_stmt->execute();
        $lost_result = $lost_stmt->get_result();
        $lost_count = $lost_result->fetch_assoc()['count'];
        
        $found_sql = "SELECT COUNT(*) as count FROM found_items WHERE user_id = ?";
        $found_stmt = $conn->prepare($found_sql);
        $found_stmt->bind_param("i", $user_id);
        $found_stmt->execute();
        $found_result = $found_stmt->get_result();
        $found_count = $found_result->fetch_assoc()['count'];
        
        echo json_encode([
            "success" => true, 
            "stats" => [
                "lost" => $lost_count,
                "found" => $found_count
            ]
        ]);
        break;
        
    default:
        echo json_encode(["success" => false, "message" => "Invalid action: " . $action]);
}
?>