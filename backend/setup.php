<?php
/**
 * Database Setup Script
 * Run this file to create database and tables
 * Access via: http://localhost/he-thong-thu-phi-mam-non/backend/setup.php
 */

// Database configuration
$db_host = 'localhost';
$db_user = 'root';
$db_pass = '';
$db_name = 'he_thong_thu_phi';

// Create connection without database first
$conn = new mysqli($db_host, $db_user, $db_pass);

if ($conn->connect_error) {
    die('Connection failed: ' . $conn->connect_error);
}

echo "<h2>Database Setup - Kindergarten Fee Management System</h2>";
echo "<hr>";

// ============== STEP 1: Create Database ==============
echo "<h3>Step 1: Creating Database...</h3>";

$sql = "CREATE DATABASE IF NOT EXISTS `" . $db_name . "` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci";

if ($conn->query($sql) === TRUE) {
    echo "✓ Database created successfully<br>";
} else {
    echo "✗ Error creating database: " . $conn->error . "<br>";
    exit;
}

// ============== STEP 2: Connect to Database ==============
$conn->select_db($db_name);

echo "<h3>Step 2: Creating Tables...</h3>";

$schema_sql = file_get_contents(__DIR__ . '/../../database/schema/01_create_database.sql');

// Split by semicolon and execute each statement
$statements = array_filter(array_map('trim', explode(';', $schema_sql)));

$table_count = 0;
foreach ($statements as $statement) {
    if (!empty($statement) && strpos($statement, 'CREATE TABLE') !== false) {
        if ($conn->query($statement) === TRUE) {
            $table_count++;
            echo "✓ Table created<br>";
        } else {
            if (strpos($conn->error, 'already exists') === false) {
                echo "✗ Error: " . $conn->error . "<br>";
            }
        }
    }
}

echo "Total tables: " . $table_count . " created<br>";

// ============== STEP 3: Load Demo Data ==============
echo "<h3>Step 3: Loading Demo Data...</h3>";

$seeder_sql = file_get_contents(__DIR__ . '/../../database/seeders/01_demo_data.sql');
$seeder_statements = array_filter(array_map('trim', explode(';', $seeder_sql)));

$row_count = 0;
foreach ($seeder_statements as $statement) {
    if (!empty($statement) && strpos(strtoupper($statement), 'INSERT INTO') !== false) {
        if ($conn->query($statement) === TRUE) {
            $row_count++;
            echo "✓ Data inserted<br>";
        } else {
            echo "✗ Error: " . $conn->error . "<br>";
        }
    }
}

echo "Total data insertions: " . $row_count . " completed<br>";

// ============== SUMMARY ==============
echo "<hr>";
echo "<h3>✓ Setup Completed Successfully!</h3>";
echo "<p>Database: <strong>" . $db_name . "</strong></p>";
echo "<p>Host: <strong>" . $db_host . "</strong></p>";
echo "<p>User: <strong>" . $db_user . "</strong></p>";

echo "<h3>Demo Accounts (Password: password123):</h3>";
echo "<ul>";
echo "<li><strong>Admin System:</strong> admin_system</li>";
echo "<li><strong>Admin School:</strong> admin_abc</li>";
echo "<li><strong>Staff:</strong> staff_finance_1</li>";
echo "<li><strong>Parent:</strong> parent_duc</li>";
echo "</ul>";

echo "<hr>";
echo "<p><a href='../../'>Back to Home</a></p>";

$conn->close();

?>
