-- ParcelGuard MySQL Schema
CREATE DATABASE IF NOT EXISTS parcelguard CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE parcelguard;

-- Users (Sellers)
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    company_name VARCHAR(150),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Courier Credentials per User
CREATE TABLE courier_credentials (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    courier_name ENUM('pathao', 'steadfast', 'redx') NOT NULL,
    api_key VARCHAR(255),
    api_secret VARCHAR(255),
    client_id VARCHAR(100),
    access_token TEXT,
    token_expires_at TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_courier (user_id, courier_name)
);

-- Customers (buyers)
CREATE TABLE customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    phone VARCHAR(20) NOT NULL,
    name VARCHAR(100),
    address TEXT,
    total_orders INT DEFAULT 0,
    total_delivered INT DEFAULT 0,
    total_returned INT DEFAULT 0,
    return_rate DECIMAL(5,2) DEFAULT 0.00,
    risk_level ENUM('high', 'medium', 'low', 'new') DEFAULT 'new',
    last_checked_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_phone (user_id, phone)
);

-- Parcels (from courier APIs)
CREATE TABLE parcels (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    courier_name ENUM('pathao', 'steadfast', 'redx') NOT NULL,
    courier_order_id VARCHAR(100) NOT NULL,
    tracking_code VARCHAR(100),
    customer_phone VARCHAR(20) NOT NULL,
    customer_name VARCHAR(100),
    customer_address TEXT,
    status ENUM('pending', 'on_the_way', 'delivered', 'returned', 'cancelled') DEFAULT 'pending',
    cod_amount DECIMAL(10,2) DEFAULT 0.00,
    cod_status ENUM('paid', 'unpaid', 'partial', 'not_applicable') DEFAULT 'unpaid',
    collected_at TIMESTAMP NULL,
    delivered_at TIMESTAMP NULL,
    returned_at TIMESTAMP NULL,
    raw_data JSON,
    synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_courier_order (user_id, courier_name, courier_order_id),
    INDEX idx_user_status (user_id, status),
    INDEX idx_user_phone (user_id, customer_phone),
    INDEX idx_cod_status (user_id, cod_status)
);

-- Return History (for risk calculation)
CREATE TABLE return_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    customer_id INT NOT NULL,
    parcel_id INT NOT NULL,
    return_reason VARCHAR(255),
    returned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE,
    FOREIGN KEY (parcel_id) REFERENCES parcels(id) ON DELETE CASCADE
);

-- Sync Logs
CREATE TABLE sync_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    courier_name ENUM('pathao', 'steadfast', 'redx') NOT NULL,
    status ENUM('success', 'failed', 'partial') NOT NULL,
    parcels_synced INT DEFAULT 0,
    error_message TEXT,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);