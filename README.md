# 🎓 Qubo Labs - Smart Attendance Management System

A comprehensive web-based attendance management system designed for educational institutions, featuring QR code scanning and peer verification to ensure accurate and fraud-proof attendance tracking.

## ✨ Features

### For Students
- 📷 QR code scanning for seat-based attendance
- 🤝 Peer verification with 4-digit codes
- 📊 Subject-wise attendance analytics with visual progress
- 🔐 Fingerprint authentication (WebAuthn)
- 📱 Fully responsive mobile interface

### For Staff
- 🎯 Create and manage attendance sessions
- 👀 Real-time monitoring with visual seat map
- ✅ Manual verification options
- 📄 PDF report generation
- 📈 Live attendance statistics

## 🛠️ Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: PHP 8.x
- **Database**: MySQL 5.7+ / MariaDB 10.4+
- **Libraries**: 
  - [html5-qrcode](https://github.com/mebjas/html5-qrcode) (v2.3.8) - QR code scanning
  - WebAuthn API - Biometric authentication

## 📋 Requirements

- Apache 2.4+ with mod_rewrite enabled
- PHP 8.0 or higher
- MySQL 5.7+ or MariaDB 10.4+
- HTTPS enabled (required for WebAuthn)
- Modern web browser (Chrome, Safari, Firefox, Edge)

## 🚀 Installation

### 1. Clone the repository
```bash
git clone https://github.com/yourusername/qubo-labs.git
cd qubo-labs
```

### 2. Create database
```bash
mysql -u root -p
CREATE DATABASE qubo_labs;
USE qubo_labs;
SOURCE qubo_labs.sql;
```

### 3. Configure database connection
Edit `config/database.php`:
```php
define('DB_HOST', 'localhost');
define('DB_USER', 'your_username');
define('DB_PASS', 'your_password');
define('DB_NAME', 'qubo_labs');
```

### 4. Set up Apache
```apache
<Directory /path/to/qubo-labs>
    Options Indexes FollowSymLinks
    AllowOverride All
    Require all granted
</Directory>
```

### 5. Enable HTTPS
```bash
# Using Let's Encrypt
sudo certbot --apache -d yourdomain.com
```

### 6. Access the application
Navigate to `https://yourdomain.com`

## 📁 Project Structure

```
qubo-labs/
├── api/                    # API endpoints
├── assets/css/             # Stylesheets
├── config/                 # Configuration files
├── includes/               # Helper functions & session management
├── staff/                  # Staff portal
├── student/                # Student portal
├── index.php               # Landing page
├── login.php               # Login page
└── qubo_labs.sql          # Database schema
```

## 🔒 Security Features

- Session-based authentication with token validation
- Single device login enforcement
- SQL injection prevention (prepared statements)
- XSS protection (output escaping)
- WebAuthn biometric authentication
- Active session protection with admin override

## 🎯 How It Works

### Student Flow
1. Login with credentials or fingerprint
2. Scan QR code on seminar hall seat
3. Receive 4-digit verification code
4. Exchange codes with neighbor
5. Attendance verified ✓

### Staff Flow
1. Create attendance session (select subject, class, hall)
2. Monitor real-time attendance on visual seat map
3. Handle edge cases with manual verification
4. End session and generate PDF report

## 📊 Database Schema

Core tables:
- `students` - Student information and credentials
- `staff` - Staff information and credentials
- `attendance_sessions` - Active/ended sessions
- `attendance_records` - Individual attendance entries
- `seminar_halls` - Hall information (3 halls)
- `seminar_seats` - 104 seats per hall
- `subjects` - Subject information
- `classes` - Class and section data

## 🔌 API Endpoints

### Student APIs
- `POST /api/submit_scan.php` - Submit QR code scan
- `POST /api/verify_attendance.php` - Verify with neighbor's code
- `POST /api/submit_manual_seat.php` - Manual seat entry

### Staff APIs
- `GET /api/get_live_data.php` - Real-time attendance data
- `POST /api/manual_verify.php` - Manual approval/rejection
- `POST /api/mark_manual_attendance.php` - Mark student present
- `POST /api/cancel_session.php` - Cancel active session

### WebAuthn APIs
- `POST /api/fingerprint_register_start.php` - Start biometric setup
- `POST /api/fingerprint_register_complete.php` - Complete setup
- `POST /api/fingerprint_auth_start.php` - Start biometric login
- `POST /api/fingerprint_auth_complete.php` - Complete login

## 📱 Responsive Design

Optimized for all devices with breakpoints:
- Desktop: 1400px+
- Tablet: 768px - 1024px
- Mobile: 360px - 480px
- Touch-optimized interfaces

## ⚠️ Important Notes

- **This is an educational prototype** - Passwords are stored in plain text
- **HTTPS is mandatory** for WebAuthn functionality
- **Browser storage is disabled** by design
- Real-time updates use 3-second polling intervals

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- [html5-qrcode](https://github.com/mebjas/html5-qrcode) library for QR scanning
- WebAuthn specification for biometric authentication
- Google Fonts for DM Sans typography

---

**Built for educational institutions to modernize attendance tracking** 🚀