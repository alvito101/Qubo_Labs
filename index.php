<?php 
require_once 'includes/session.php';

// If already logged in, redirect to appropriate page
if (isLoggedIn()) {
    if (isStudent()) {
        header('Location: student/index.php');
        exit();
    } elseif (isStaff()) {
        header('Location: staff/index.php');
        exit();
    }
} 
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Qubo Labs - Attendance System</title>
    <link rel="stylesheet" href="assets/css/style.css">
    <style>
        html, body {
            height: 100%;
            margin: 0;
            padding: 0;
            overflow-x: hidden;
        }

        body {
            display: flex;
            flex-direction: column;
            min-height: 100vh;
        }

        .landing-container {
            flex: 1;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 40px 20px 20px 20px;
            background: linear-gradient(135deg, #5a74e7 0%, #1b58dc 100%);
            overflow-y: auto;
        }

        .landing-container .header {
            margin-bottom: 50px;
            margin-top: 0;
        }

        .landing-container .login-options {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 3rem;
            flex-wrap: wrap;
            max-width: 1200px;
            width: 100%;
        }

        /* Mobile Responsive */
        @media (max-width: 768px) {
            .landing-container {
                padding: 30px 20px 20px 20px;
                justify-content: flex-start;
            }
            
            .landing-container .header {
                margin-bottom: 30px;
                margin-top: 20px;
            }
            
            .landing-container .login-options {
                gap: 1.5rem;
                flex-direction: column;
                padding: 0 1rem;
            }
        }

        @media (max-width: 480px) {
            .landing-container {
                padding: 20px 15px 20px 15px;
            }
            
            .landing-container .header {
                margin-bottom: 25px;
                margin-top: 15px;
            }
            
            .landing-container .login-options {
                gap: 1.2rem;
            }
        }

        @media (max-width: 360px) {
            .landing-container {
                padding: 15px 10px 15px 10px;
            }
            
            .landing-container .header {
                margin-bottom: 20px;
            }
            
            .landing-container .login-options {
                gap: 1rem;
            }
        }

        /* Landscape orientation adjustments */
        @media (max-height: 600px) and (orientation: landscape) {
            .landing-container {
                padding: 20px 20px 20px 20px;
            }
            
            .landing-container .header {
                margin-bottom: 20px;
                margin-top: 10px;
            }
            
            .landing-container .login-options {
                flex-direction: row;
                gap: 2rem;
            }
        }

        /* Very short screens */
        @media (max-height: 500px) {
            .landing-container {
                padding: 15px 20px 15px 20px;
            }
            
            .landing-container .header {
                margin-bottom: 15px;
                margin-top: 5px;
            }
        }
    </style>
</head>
<body>
    <div class="landing-container">
        <div class="header">
            <h1>Qubo Labs</h1>
            <p>Smart Attendance Management System</p>
        </div>
        
        <div class="login-options">
            <div class="login-card">
                <div class="icon">👨‍🎓</div>
                <h2>Student Login</h2>
                <p>Mark your attendance by scanning QR codes</p>
                <a href="login.php?type=student" class="btn btn-primary">Login as Student</a>
            </div>
            
            <div class="login-card">
                <div class="icon">👨‍🏫</div>
                <h2>Staff Login</h2>
                <p>Manage attendance sessions and view analytics</p>
                <a href="login.php?type=staff" class="btn btn-secondary">Login as Staff</a>
            </div>
        </div>
    </div>
</body>
</html>