<?php
require_once '../includes/session.php';
require_once '../includes/functions.php';
require_once '../config/database.php';
requireStudent();

// Validate session token
$conn = getDBConnection();
$stmt = $conn->prepare("SELECT session_token FROM students WHERE student_id = ?");
$stmt->bind_param("i", $_SESSION['user_id']);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();
$stmt->close();

// Check if session token matches
if (!$user || $user['session_token'] !== $_SESSION['session_token']) {
    closeDBConnection($conn);
    session_unset();
    session_destroy();
    header('Location: ../index.php?error=session_expired');
    exit();
}

$class_id = $_SESSION['class_id'];
$student_id = $_SESSION['user_id'];
$active_session = getActiveSession($class_id);

// Get student's attendance summary by subject
$stmt = $conn->prepare("
    SELECT 
        sub.subject_id,
        sub.subject_code,
        sub.subject_name,
        sub.subject_type,
        COUNT(DISTINCT ats.session_id) AS total_sessions,
        COUNT(DISTINCT CASE WHEN ar.status = 'verified' THEN ar.record_id END) AS attended_sessions,
        COALESCE(
            ROUND(
                (COUNT(DISTINCT CASE WHEN ar.status = 'verified' THEN ar.record_id END) * 100.0) / 
                NULLIF(COUNT(DISTINCT ats.session_id), 0), 
                1
            ), 
            0
        ) AS attendance_percentage
    FROM subjects sub
    LEFT JOIN student_subjects ss ON sub.subject_id = ss.subject_id AND ss.student_id = ?
    LEFT JOIN attendance_sessions ats ON ats.class_id = ? AND ats.subject_id = sub.subject_id AND ats.status = 'ended'
    LEFT JOIN attendance_records ar ON ar.session_id = ats.session_id AND ar.student_id = ?
    WHERE ss.mapping_id IS NOT NULL
    GROUP BY sub.subject_id, sub.subject_code, sub.subject_name, sub.subject_type
    ORDER BY sub.subject_code
");
$stmt->bind_param("iii", $student_id, $class_id, $student_id);
$stmt->execute();
$result = $stmt->get_result();
$subjects_attendance = [];
while ($row = $result->fetch_assoc()) {
    $subjects_attendance[] = $row;
}
$stmt->close();

// Calculate overall attendance percentage
$total_sessions_all = 0;
$total_attended_all = 0;
foreach ($subjects_attendance as $subject) {
    $total_sessions_all += $subject['total_sessions'];
    $total_attended_all += $subject['attended_sessions'];
}
$overall_percentage = $total_sessions_all > 0 ? round(($total_attended_all / $total_sessions_all) * 100, 1) : 0;
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Student Dashboard - Qubo Labs</title>
    <link rel="stylesheet" href="../assets/css/style.css">
    <style>
        /* Complete Styles for student/index.php - Paste in <style> tag in <head> */

        /* Enhanced Navbar Styles */
        .navbar {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 20px 40px;
            background: white;
            border-bottom: 1px solid var(--border);
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
        }

        .nav-user {
            display: flex;
            align-items: center;
            gap: 20px;
        }

        .nav-user-info {
            text-align: right;
            line-height: 1.3;
        }

        .nav-user-greeting {
            font-size: 10px;
            font-weight: 700;
            letter-spacing: 1px;
            color: var(--text-secondary);
            text-transform: uppercase;
        }

        .nav-user-name {
            font-size: 14px;
            font-weight: 800;
            color: var(--text-primary);
        }

        .hamburger-btn {
            width: 40px;
            height: 40px;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 5px;
            background: var(--primary);
            border: none;
            border-radius: 8px;
            cursor: pointer;
            transition: all 0.3s ease;
        }

        .hamburger-btn:hover {
            background: #1e40af;
            transform: scale(1.05);
        }

        .hamburger-btn span {
            width: 20px;
            height: 2px;
            background: white;
            border-radius: 2px;
            transition: all 0.3s ease;
        }

        .hamburger-btn.active span:nth-child(1) {
            transform: translateY(7px) rotate(45deg);
        }

        .hamburger-btn.active span:nth-child(2) {
            opacity: 0;
        }

        .hamburger-btn.active span:nth-child(3) {
            transform: translateY(-7px) rotate(-45deg);
        }

        /* Sidebar Styles */
        .sidebar-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 9998;
            opacity: 0;
            visibility: hidden;
            transition: all 0.3s ease;
        }

        .sidebar-overlay.active {
            opacity: 1;
            visibility: visible;
        }

        .sidebar {
            position: fixed;
            top: 0;
            right: -350px;
            width: 350px;
            height: 100%;
            background: white;
            box-shadow: -4px 0 20px rgba(0, 0, 0, 0.15);
            z-index: 9999;
            transition: right 0.3s ease;
            display: flex;
            flex-direction: column;
        }

        .sidebar.active {
            right: 0;
        }

        .sidebar-header {
            padding: 30px;
            background: linear-gradient(135deg, var(--primary) 0%, #1e40af 100%);
            color: white;
        }

        .sidebar-header h2 {
            font-size: 18px;
            font-weight: 800;
            margin-bottom: 8px;
            letter-spacing: 0.5px;
        }

        .sidebar-header p {
            font-size: 13px;
            opacity: 0.9;
        }

        .sidebar-content {
            flex: 1;
            padding: 20px;
            overflow-y: auto;
        }

        .sidebar-menu {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .sidebar-menu-item {
            margin-bottom: 10px;
        }

        .sidebar-menu-link {
            display: flex;
            align-items: center;
            gap: 15px;
            padding: 16px 20px;
            background: #f8fafc;
            border: 1px solid var(--border);
            border-radius: 10px;
            text-decoration: none;
            color: var(--text-primary);
            font-weight: 600;
            font-size: 14px;
            transition: all 0.2s ease;
            cursor: pointer;
        }

        .sidebar-menu-link:hover {
            background: #e2e8f0;
            border-color: var(--primary);
            transform: translateX(-4px);
        }

        .sidebar-menu-icon {
            font-size: 20px;
        }

        .sidebar-menu-link.danger {
            background: #fee2e2;
            border-color: #fca5a5;
            color: var(--danger);
        }

        .sidebar-menu-link.danger:hover {
            background: #fecaca;
            border-color: var(--danger);
        }

        .sidebar-menu-link.disabled {
            opacity: 0.5;
            cursor: not-allowed;
            /* Removed pointer-events: none to allow clicking */
        }
        
        .sidebar-menu-link.disabled:hover {
            background: #fee2e2;
            border-color: #fca5a5;
            transform: translateX(-4px);
        }

        /* Logout Confirmation Modal */
        .logout-confirmation-modal {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 9999;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .logout-confirmation-modal.active {
            display: flex;
        }

        .logout-confirmation-content {
            background: white;
            padding: 40px;
            border-radius: 16px;
            max-width: 450px;
            width: 90%;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            text-align: center;
        }

        .logout-confirmation-content h2 {
            color: var(--text-primary);
            margin-bottom: 12px;
            font-size: 24px;
            font-weight: 800;
        }

        .logout-confirmation-content p {
            color: var(--text-secondary);
            margin-bottom: 30px;
            font-size: 15px;
        }

        .logout-confirmation-buttons {
            display: flex;
            gap: 12px;
        }

        .logout-confirmation-btn {
            flex: 1;
            padding: 14px;
            border: none;
            border-radius: 10px;
            font-size: 15px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            font-family: 'DM Sans', sans-serif;
        }

        .logout-confirmation-btn-cancel {
            background: var(--secondary);
            color: white;
        }

        .logout-confirmation-btn-cancel:hover {
            background: #475569;
        }

        .logout-confirmation-btn-logout {
            background: var(--danger);
            color: white;
        }

        .logout-confirmation-btn-logout:hover {
            background: #dc2626;
        }

        /* Admin Logout Modal */
        .admin-modal-overlay {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.7);
            z-index: 10000;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .admin-modal-overlay.active {
            display: flex;
        }

        .admin-modal-content {
            background: white;
            padding: 40px 35px;
            border-radius: 16px;
            max-width: 550px;
            width: 90%;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        }

        .admin-modal-content h2 {
            color: var(--text-primary);
            margin-bottom: 10px;
            font-size: 24px;
            font-weight: 800;
            text-align: center;
        }

        .admin-modal-content p {
            color: var(--text-secondary);
            margin-bottom: 20px;
            text-align: center;
            font-size: 14px;
            line-height: 1.6;
        }

        .session-info-box {
            background: #fef3c7;
            border: 2px solid #fbbf24;
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 20px;
        }

        .session-info-box .session-status {
            font-size: 16px;
            font-weight: 800;
            color: #92400e;
            margin-bottom: 8px;
            display: flex;
            align-items: center;
            gap: 8px;
            justify-content: center;
        }

        .session-info-box .info-text {
            font-size: 12px;
            color: #78350f;
            line-height: 1.5;
        }

        .admin-section-divider {
            display: flex;
            align-items: center;
            margin: 20px 0;
            color: var(--text-secondary);
            font-size: 12px;
            font-weight: 600;
        }

        .admin-section-divider::before,
        .admin-section-divider::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
        }

        .admin-section-divider span {
            padding: 0 12px;
        }

        .admin-code-input-group {
            display: flex;
            gap: 12px;
            justify-content: center;
            margin: 30px 0;
            flex-wrap: wrap;
        }

        .admin-code-digit {
            width: 50px;
            height: 60px;
            padding: 0;
            font-size: 32px;
            text-align: center;
            border: 2px solid var(--border);
            border-radius: 12px;
            font-family: 'DM Sans', sans-serif;
            font-weight: 800;
            background: white;
            color: var(--text-primary);
            outline: none;
            transition: all 0.2s;
        }

        .admin-code-digit:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
            transform: scale(1.05);
        }

        .admin-code-digit::-webkit-outer-spin-button,
        .admin-code-digit::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }

        .admin-code-digit[type=number] {
            -moz-appearance: textfield;
        }

        .admin-modal-buttons {
            display: flex;
            gap: 14px;
            margin-top: 20px;
        }

        .admin-modal-btn {
            flex: 1;
            padding: 14px;
            border: none;
            border-radius: 10px;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            font-family: 'DM Sans', sans-serif;
        }

        .admin-modal-btn-primary {
            background: var(--danger);
            color: white;
        }

        .admin-modal-btn-primary:hover {
            background: #dc2626;
        }

        .admin-modal-btn-secondary {
            background: var(--secondary);
            color: white;
        }

        .admin-modal-btn-secondary:hover {
            background: #475569;
        }

        .admin-error-message {
            background: #fee2e2;
            color: #991b1b;
            padding: 12px;
            border-radius: 10px;
            margin-top: 16px;
            text-align: center;
            font-weight: 600;
            font-size: 13px;
            display: none;
        }

        /* Dashboard Grid */
        .dashboard-grid {
            display: grid;
            grid-template-columns: 300px 1fr;
            gap: 20px;
            margin-bottom: 30px;
        }

        /* Overall Attendance Card */
        .overall-attendance-card {
            background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
            border-radius: 12px;
            padding: 30px;
            color: white;
            text-align: center;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .overall-attendance-card.critical {
            background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
            box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }

        .overall-attendance-card.warning {
            background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
            box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
        }

        .overall-attendance-card.good {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .overall-attendance-card.excellent {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
        }

        .overall-attendance-card h2 {
            font-size: 16px;
            font-weight: 700;
            margin-bottom: 20px;
            opacity: 0.95;
            letter-spacing: 0.5px;
            text-transform: uppercase;
        }

        .overall-radial-progress {
            width: 180px;
            height: 180px;
            margin: 0 auto 20px;
            position: relative;
        }

        .overall-radial-progress svg {
            display: block;
            width: 100%;
            height: 100%;
            transform: rotate(-90deg);
        }

        .overall-radial-progress circle {
            fill: none;
            stroke-width: 12;
        }

        .overall-radial-progress .bg-circle {
            stroke: rgba(255, 255, 255, 0.2);
        }

        .overall-radial-progress .progress-circle {
            stroke: white;
            stroke-linecap: round;
            transition: stroke-dashoffset 0.5s ease;
        }

        .overall-radial-progress .percentage {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 32px;
            font-weight: 800;
            color: white;
        }

        .overall-stats {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-top: 20px;
            width: 100%;
        }

        .overall-stat {
            text-align: center;
        }

        .overall-stat-value {
            font-size: 28px;
            font-weight: 800;
            margin-bottom: 4px;
        }

        .overall-stat-label {
            font-size: 11px;
            opacity: 0.9;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }

        /* Subject Cards Grid */
        .subjects-grid {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            gap: 16px;
            margin-bottom: 30px;
        }

        .subject-card {
            background: white;
            border-radius: 12px;
            padding: 20px;
            text-align: center;
            border: 1px solid var(--border);
            transition: all 0.3s ease;
            display: flex;
            flex-direction: column;
            align-items: center;
        }

        .subject-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 8px 16px rgba(0, 0, 0, 0.1);
        }

        .subject-header {
            margin-bottom: 12px;
            width: 100%;
        }

        .subject-code {
            font-size: 14px;
            font-weight: 800;
            color: var(--primary);
            margin-bottom: 4px;
            letter-spacing: 0.5px;
        }

        .subject-name {
            font-size: 11px;
            color: var(--text-secondary);
            font-weight: 600;
            line-height: 1.3;
            min-height: 32px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .radial-progress {
            width: 120px;
            height: 120px;
            margin: 0 auto 12px;
            position: relative;
        }

        .radial-progress svg {
            display: block;
            width: 100%;
            height: 100%;
            transform: rotate(-90deg);
        }

        .radial-progress circle {
            fill: none;
            stroke-width: 8;
        }

        .radial-progress .bg-circle {
            stroke: #f1f5f9;
        }

        .radial-progress .progress-circle {
            stroke-linecap: round;
            transition: stroke-dashoffset 0.5s ease;
        }

        .radial-progress .percentage {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 22px;
            font-weight: 800;
            color: var(--text-primary);
        }

        .attendance-stats {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 8px;
            font-size: 11px;
            color: var(--text-secondary);
            font-weight: 600;
            width: 100%;
        }

        .stat-value {
            color: var(--text-primary);
            font-weight: 700;
        }

        /* Progress Colors */
        .progress-critical { stroke: #ef4444; }
        .progress-warning { stroke: #f59e0b; }
        .progress-good { stroke: #3b82f6; }
        .progress-excellent { stroke: #10b981; }

        /* No Sessions Message */
        .no-sessions-message {
            text-align: center;
            padding: 40px;
            background: #f8fafc;
            border-radius: 12px;
            border: 1px solid var(--border);
            margin-bottom: 30px;
        }

        .no-sessions-message h3 {
            color: var(--text-primary);
            margin-bottom: 8px;
            font-size: 18px;
        }

        .no-sessions-message p {
            color: var(--text-secondary);
            font-size: 14px;
        }

        /* Mobile Responsive */
        @media (max-width: 1400px) {
            .subjects-grid {
                grid-template-columns: repeat(4, 1fr);
            }
        }

        @media (max-width: 1024px) {
            .dashboard-grid {
                grid-template-columns: 1fr;
            }
            
            .subjects-grid {
                grid-template-columns: repeat(3, 1fr);
            }
        }

        @media (max-width: 768px) {
            html {
                scroll-behavior: smooth;
                -webkit-overflow-scrolling: touch;
            }
            
            body {
                -webkit-overflow-scrolling: touch;
            }
            
            .container {
                -webkit-overflow-scrolling: touch;
            }
            
            .navbar {
                padding: 15px 20px;
                display: grid;
                grid-template-columns: 1fr auto auto;
                gap: 12px;
                align-items: center;
            }
            
            .nav-brand {
                font-size: 15px;
                grid-column: 1;
            }
            
            .nav-user {
                grid-column: 2;
                gap: 12px;
            }
            
            .nav-user-info {
                display: block;
                text-align: right;
            }
            
            .nav-user-greeting {
                font-size: 9px;
            }
            
            .nav-user-name {
                font-size: 12px;
                white-space: nowrap;
            }
            
            .hamburger-btn {
                grid-column: 3;
                width: 40px;
                height: 40px;
            }
            
            .hamburger-btn span {
                width: 20px;
            }
            
            .sidebar {
                width: 80%;
                max-width: 320px;
                right: -80%;
            }
            
            .sidebar-header {
                padding: 24px;
            }
            
            .sidebar-header h2 {
                font-size: 16px;
            }
            
            .sidebar-header p {
                font-size: 12px;
            }
            
            .sidebar-content {
                padding: 16px;
            }
            
            .sidebar-menu-link {
                padding: 14px 16px;
                font-size: 13px;
            }
            
            .logout-confirmation-content {
                padding: 30px 24px;
                width: 95%;
            }
            
            .logout-confirmation-content h2 {
                font-size: 20px;
            }
            
            .logout-confirmation-content p {
                font-size: 14px;
                margin-bottom: 24px;
            }
            
            .logout-confirmation-buttons {
                flex-direction: column;
                gap: 10px;
            }
            
            .logout-confirmation-btn {
                width: 100%;
                padding: 13px;
                font-size: 14px;
            }
            
            .admin-modal-content {
                padding: 30px 20px;
                width: 95%;
            }
            
            .admin-modal-content h2 {
                font-size: 22px;
            }
            
            .admin-modal-content p {
                font-size: 13px;
                margin-bottom: 18px;
            }
            
            .session-info-box {
                padding: 12px;
            }
            
            .session-info-box .session-status {
                font-size: 14px;
            }
            
            .session-info-box .info-text {
                font-size: 11px;
            }
            
            .admin-section-divider {
                font-size: 11px;
                margin: 18px 0;
            }
            
            .admin-section-divider span {
                padding: 0 10px;
            }
            
            .admin-code-input-group {
                gap: 10px;
                margin: 25px 0;
            }
            
            .admin-code-digit {
                width: 45px;
                height: 55px;
                font-size: 28px;
            }
            
            .admin-modal-buttons {
                flex-direction: column;
                gap: 12px;
            }
            
            .admin-modal-btn {
                width: 100%;
                padding: 14px;
                font-size: 14px;
            }
            
            .admin-error-message {
                font-size: 12px;
                padding: 11px;
            }
            
            .subjects-grid {
                grid-template-columns: repeat(2, 1fr);
                gap: 14px;
            }
            
            .subject-card {
                padding: 18px;
            }
            
            .radial-progress {
                width: 110px;
                height: 110px;
            }
            
            .radial-progress .percentage {
                font-size: 20px;
            }
            
            .overall-radial-progress {
                width: 160px;
                height: 160px;
            }
            
            .overall-radial-progress .percentage {
                font-size: 28px;
            }
            
            .overall-attendance-card {
                padding: 24px;
            }
            
            .overall-stat-value {
                font-size: 24px;
            }
        }

        @media (max-width: 480px) {
            .navbar {
                padding: 12px 16px;
                gap: 10px;
            }
            
            .nav-brand {
                font-size: 14px;
            }
            
            .nav-user {
                gap: 10px;
            }
            
            .nav-user-greeting {
                font-size: 8px;
            }
            
            .nav-user-name {
                font-size: 11px;
            }
            
            .hamburger-btn {
                width: 38px;
                height: 38px;
            }
            
            .hamburger-btn span {
                width: 18px;
            }
            
            .sidebar {
                width: 85%;
            }
            
            .sidebar-header {
                padding: 20px;
            }
            
            .sidebar-header h2 {
                font-size: 15px;
            }
            
            .sidebar-header p {
                font-size: 11px;
            }
            
            .sidebar-menu-link {
                padding: 12px 14px;
                font-size: 12px;
                gap: 12px;
            }
            
            .sidebar-menu-icon {
                font-size: 18px;
            }
            
            .logout-confirmation-content {
                padding: 24px 20px;
            }
            
            .logout-confirmation-content h2 {
                font-size: 18px;
            }
            
            .logout-confirmation-content p {
                font-size: 13px;
                margin-bottom: 20px;
            }
            
            .admin-modal-content {
                padding: 24px 16px;
            }
            
            .admin-modal-content h2 {
                font-size: 20px;
                margin-bottom: 10px;
            }
            
            .admin-modal-content p {
                font-size: 12px;
                margin-bottom: 16px;
            }
            
            .session-info-box {
                padding: 11px;
                margin-bottom: 18px;
            }
            
            .session-info-box .session-status {
                font-size: 13px;
                margin-bottom: 6px;
            }
            
            .session-info-box .info-text {
                font-size: 10px;
            }
            
            .admin-section-divider {
                font-size: 10px;
                margin: 16px 0;
            }
            
            .admin-section-divider span {
                padding: 0 8px;
            }
            
            .admin-code-input-group {
                gap: 8px;
                margin: 22px 0;
            }
            
            .admin-code-digit {
                width: 42px;
                height: 52px;
                font-size: 26px;
            }
            
            .admin-modal-btn {
                padding: 13px;
                font-size: 13px;
            }
            
            .subjects-grid {
                gap: 12px;
            }
            
            .subject-card {
                padding: 16px;
            }
            
            .radial-progress {
                width: 100px;
                height: 100px;
            }
            
            .radial-progress .percentage {
                font-size: 18px;
            }
            
            .overall-radial-progress {
                width: 150px;
                height: 150px;
            }
            
            .overall-radial-progress .percentage {
                font-size: 26px;
            }
            
            .overall-stat-value {
                font-size: 22px;
            }
        }

        @media (max-width: 360px) {
            .navbar {
                padding: 10px 14px;
            }
            
            .nav-brand {
                font-size: 13px;
            }
            
            .hamburger-btn {
                width: 36px;
                height: 36px;
            }
            
            .hamburger-btn span {
                width: 16px;
            }
            
            .sidebar-menu-link {
                padding: 10px 12px;
            }
            
            .admin-modal-content {
                padding: 20px 14px;
            }
            
            .admin-modal-content h2 {
                font-size: 18px;
            }
            
            .admin-code-digit {
                width: 38px;
                height: 48px;
                font-size: 24px;
            }
            
            .session-info-box .session-status {
                font-size: 12px;
            }
            
            .overall-radial-progress {
                width: 140px;
                height: 140px;
            }
            
            .overall-radial-progress .percentage {
                font-size: 24px;
            }
            
            .radial-progress {
                width: 95px;
                height: 95px;
            }
            
            .radial-progress .percentage {
                font-size: 17px;
            }
        }
    </style>
</head>
<body>
    <!-- Sidebar Overlay -->
    <div class="sidebar-overlay" id="sidebar-overlay" onclick="closeSidebar()"></div>

    <!-- Sidebar -->
    <div class="sidebar" id="sidebar">
        <div class="sidebar-header">
            <h2>MENU</h2>
            <p>Student Dashboard Options</p>
        </div>
        <div class="sidebar-content">
            <ul class="sidebar-menu">
                <li class="sidebar-menu-item">
                    <a href="setup_fingerprint.php" class="sidebar-menu-link">
                        <span class="sidebar-menu-icon">🔒</span>
                        <span>Fingerprint Setup</span>
                    </a>
                </li>
                <li class="sidebar-menu-item">
                    <div class="sidebar-menu-link danger<?php echo $active_session ? ' disabled' : ''; ?>" id="sidebar-logout-btn" onclick="handleLogoutClick()">
                        <span class="sidebar-menu-icon">🚪</span>
                        <span>Logout</span>
                    </div>
                </li>
            </ul>
        </div>
    </div>

    <div class="navbar">
        <div class="nav-brand">Qubo Labs - Student</div>
        <div class="nav-user">
            <div class="nav-user-info">
                <div class="nav-user-greeting">WELCOME,</div>
                <div class="nav-user-name"><?php echo htmlspecialchars($_SESSION['user_name']); ?></div>
            </div>
            <button class="hamburger-btn" id="hamburger-btn" onclick="toggleSidebar()">
                <span></span>
                <span></span>
                <span></span>
            </button>
        </div>
    </div>
    
    <!-- Logout Confirmation Modal -->
    <div id="logout-confirmation-modal" class="logout-confirmation-modal">
        <div class="logout-confirmation-content">
            <h2>🚪 Logout Confirmation</h2>
            <p>Are you sure you want to logout?</p>
            <div class="logout-confirmation-buttons">
                <button class="logout-confirmation-btn logout-confirmation-btn-cancel" onclick="closeLogoutConfirmation()">
                    Cancel
                </button>
                <button class="logout-confirmation-btn logout-confirmation-btn-logout" onclick="confirmLogout()">
                    Logout
                </button>
            </div>
        </div>
    </div>
    
    <!-- Admin Logout Modal -->
    <div id="admin-modal" class="admin-modal-overlay">
        <div class="admin-modal-content">
            <h2>🔐 Active Session Detected</h2>
            <p>You cannot logout while there is an active attendance session.</p>
            
            <div class="session-info-box">
                <div class="session-status">
                    🔴 Session Active
                </div>
                <div class="info-text">
                    Please wait for the session to end or contact your instructor.<br>
                    You cannot logout until all attendance sessions are completed.
                </div>
            </div>
            
            <div class="admin-section-divider">
                <span>OR if you're an admin</span>
            </div>
            
            <p style="margin-bottom: 20px; margin-top: 0;">Enter the admin code to logout immediately</p>
            
            <div class="admin-code-input-group">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-1" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-2" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-3" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-4" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-5" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-6" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-7" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
                <input type="number" 
                    class="admin-code-digit" 
                    id="admin-digit-8" 
                    maxlength="1" 
                    min="0" 
                    max="9"
                    autocomplete="off">
            </div>
            
            <div class="admin-error-message" id="admin-error"></div>
            
            <div class="admin-modal-buttons">
                <button class="admin-modal-btn admin-modal-btn-secondary" onclick="closeAdminModal()">
                    Cancel
                </button>
                <button class="admin-modal-btn admin-modal-btn-primary" onclick="verifyAdminCode()">
                    Logout
                </button>
            </div>
        </div>
    </div>
    
    <div class="container">
        <div class="dashboard-header">
            <h1>Attendance Dashboard</h1>
        </div>
        
        <div class="dashboard-grid">
            <!-- Overall Attendance Card -->
            <div class="overall-attendance-card">
                <h2>📊 Overall Attendance</h2>
                <div class="overall-radial-progress">
                    <?php
                        $radius = 70;
                        $circumference = 2 * pi() * $radius;
                        $offset = $circumference - ($overall_percentage / 100) * $circumference;
                    ?>
                    <svg width="180" height="180" viewBox="0 0 180 180">
                        <circle class="bg-circle" cx="90" cy="90" r="<?php echo $radius; ?>"></circle>
                        <circle class="progress-circle" 
                                cx="90" cy="90" r="<?php echo $radius; ?>"
                                stroke-dasharray="<?php echo $circumference; ?>"
                                stroke-dashoffset="<?php echo $offset; ?>">
                        </circle>
                    </svg>
                    <div class="percentage"><?php echo number_format($overall_percentage, 1); ?>%</div>
                </div>
                <div class="overall-stats">
                    <div class="overall-stat">
                        <div class="overall-stat-value"><?php echo $total_attended_all; ?></div>
                        <div class="overall-stat-label">Attended</div>
                    </div>
                    <div class="overall-stat">
                        <div class="overall-stat-value"><?php echo $total_sessions_all; ?></div>
                        <div class="overall-stat-label">Total</div>
                    </div>
                </div>
            </div>
            
            <!-- Active Session Card -->
            <div>
                <?php if ($active_session): ?>
                    <?php
                    $has_marked = hasMarkedAttendance($active_session['session_id'], $student_id);
                    $attendance_record = getStudentAttendanceRecord($active_session['session_id'], $student_id);
                    ?>
                    
                    <div class="session-card active">
                        <div class="session-badge">ACTIVE SESSION</div>
                        <h2><?php echo htmlspecialchars($active_session['session_name']); ?></h2>
                        <p class="session-time">Started: <?php echo date('M d, Y h:i A', strtotime($active_session['start_time'])); ?></p>
                        
                        <?php if (!$has_marked): ?>
                            <a href="scan_qr.php?session_id=<?php echo $active_session['session_id']; ?>" class="btn btn-primary btn-large">
                                📷 Scan QR Code
                            </a>
                        <?php elseif ($attendance_record['status'] === 'scanned' && !$attendance_record['no_neighbours']): ?>
                            <div class="status-message warning">
                                <h3>⏳ Waiting for Verification</h3>
                                <p>Your QR code has been scanned. Share your verification code with your neighbor.</p>
                                <div class="verification-code-display">
                                    <?php echo htmlspecialchars($attendance_record['verification_code']); ?>
                                </div>
                                <p class="info-text">Your neighbor should enter this code to verify your attendance.</p>
                                <a href="verify_code.php?session_id=<?php echo $active_session['session_id']; ?>" class="btn btn-primary" style="margin-top: 20px;">
                                    Enter Neighbor's Code
                                </a>
                            </div>
                        <?php elseif ($attendance_record['status'] === 'scanned' && $attendance_record['no_neighbours']): ?>
                            <div class="status-message warning">
                                <h3>⚠️ Not Verified</h3>
                                <p>You marked "No Neighbours" - Your attendance is recorded but not verified.</p>
                                <p class="info-text">Your attendance will appear as "Not Verified" in the report.</p>
                                <div class="attendance-details">
                                    <p><strong>Seat:</strong> <?php 
                                        $stmt = $conn->prepare("SELECT seat_number FROM seminar_seats WHERE seat_id = ?");
                                        $stmt->bind_param("i", $attendance_record['seat_id']);
                                        $stmt->execute();
                                        $result = $stmt->get_result();
                                        $seat = $result->fetch_assoc();
                                        echo htmlspecialchars($seat['seat_number']);
                                        $stmt->close();
                                    ?></p>
                                    <p><strong>Time:</strong> <?php echo date('h:i A', strtotime($attendance_record['scanned_at'])); ?></p>
                                </div>
                            </div>
                        <?php elseif ($attendance_record['status'] === 'verified'): ?>
                            <div class="status-message success">
                                <h3>✅ Attendance Verified</h3>
                                <p>Your attendance has been successfully marked and verified.</p>
                                <div class="verification-code-display">
                                    <?php echo htmlspecialchars($attendance_record['verification_code']); ?>
                                </div>
                                <p class="info-text">Your verification code (for your neighbor's reference)</p>
                                <div class="attendance-details">
                                    <p><strong>Seat:</strong> <?php 
                                        $stmt = $conn->prepare("SELECT seat_number FROM seminar_seats WHERE seat_id = ?");
                                        $stmt->bind_param("i", $attendance_record['seat_id']);
                                        $stmt->execute();
                                        $result = $stmt->get_result();
                                        $seat = $result->fetch_assoc();
                                        echo htmlspecialchars($seat['seat_number']);
                                        $stmt->close();
                                    ?></p>
                                    <p><strong>Time:</strong> <?php echo date('h:i A', strtotime($attendance_record['verified_at'])); ?></p>
                                </div>
                            </div>
                        <?php endif; ?>
                    </div>
                <?php else: ?>
                    <div class="no-session-message">
                        <div class="icon">🗓️</div>
                        <h2>No Active Session</h2>
                        <p>There are no active attendance sessions at the moment.</p>
                        <p class="info-text">Please wait for your instructor to start a session.</p>
                    </div>
                <?php endif; ?>
            </div>
        </div>
        
        <!-- Subjects Attendance Overview -->
        <div style="margin-top: 40px;">
            <h2 style="margin-bottom: 20px; color: var(--text-primary); font-size: 24px;">Subject-wise Attendance</h2>
            
            <?php if (empty($subjects_attendance)): ?>
                <div class="no-sessions-message">
                    <h3>📚 No Attendance Data Yet</h3>
                    <p>Attendance tracking will appear here once sessions are conducted.</p>
                </div>
            <?php else: ?>
                <div class="subjects-grid">
                    <?php foreach ($subjects_attendance as $subject): ?>
                        <?php
                            $percentage = $subject['attendance_percentage'];
                            $progress_class = 'progress-excellent';
                            if ($percentage < 75) $progress_class = 'progress-critical';
                            elseif ($percentage < 80) $progress_class = 'progress-warning';
                            elseif ($percentage < 85) $progress_class = 'progress-good';
                            
                            // Calculate circle progress
                            $radius = 50;
                            $circumference = 2 * pi() * $radius;
                            $offset = $circumference - ($percentage / 100) * $circumference;
                        ?>
                        <div class="subject-card">
                            <div class="subject-header">
                                <div class="subject-code"><?php echo htmlspecialchars($subject['subject_code']); ?></div>
                                <div class="subject-name"><?php echo htmlspecialchars($subject['subject_name']); ?></div>
                            </div>
                            
                            <div class="radial-progress">
                                <svg width="120" height="120" viewBox="0 0 120 120">
                                    <circle class="bg-circle" cx="60" cy="60" r="<?php echo $radius; ?>"></circle>
                                    <circle class="progress-circle <?php echo $progress_class; ?>" 
                                            cx="60" cy="60" r="<?php echo $radius; ?>"
                                            stroke-dasharray="<?php echo $circumference; ?>"
                                            stroke-dashoffset="<?php echo $offset; ?>">
                                    </circle>
                                </svg>
                                <div class="percentage"><?php echo number_format($percentage, 1); ?>%</div>
                            </div>
                            
                            <div class="attendance-stats">
                                <span class="stat-value"><?php echo $subject['attended_sessions']; ?></span>
                                <span>/</span>
                                <span class="stat-value"><?php echo $subject['total_sessions']; ?></span>
                                <span>classes</span>
                            </div>
                        </div>
                    <?php endforeach; ?>
                </div>
            <?php endif; ?>
        </div>
    </div>
    
    <?php closeDBConnection($conn); ?>
    
    <script>
        // Pass PHP active session status to JavaScript
        const hasActiveSession = <?php echo $active_session ? 'true' : 'false'; ?>;
        
        // Admin code
        const ADMIN_CODE = '19150431';
        
        // Sidebar functions
        function toggleSidebar() {
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            const hamburger = document.getElementById('hamburger-btn');
            
            sidebar.classList.toggle('active');
            overlay.classList.toggle('active');
            hamburger.classList.toggle('active');
        }

        function closeSidebar() {
            const sidebar = document.getElementById('sidebar');
            const overlay = document.getElementById('sidebar-overlay');
            const hamburger = document.getElementById('hamburger-btn');
            
            sidebar.classList.remove('active');
            overlay.classList.remove('active');
            hamburger.classList.remove('active');
        }
        
        // Handle logout button click
        function handleLogoutClick() {
            closeSidebar(); // Always close sidebar first
            
            if (hasActiveSession) {
                // Active session exists, show admin modal
                showAdminModal();
            } else {
                // No active session, show regular logout confirmation
                showLogoutConfirmation();
            }
        }
        
        function performLogout() {
            // This function is now only called from admin code or confirmation
            allowNavigation = true;
            window.location.href = '../logout.php';
        }
        
        // Logout confirmation functions
        function showLogoutConfirmation() {
            document.getElementById('logout-confirmation-modal').classList.add('active');
        }
        
        function closeLogoutConfirmation() {
            document.getElementById('logout-confirmation-modal').classList.remove('active');
        }
        
        function confirmLogout() {
            performLogout();
        }
        
        // Admin modal functions
        function showAdminModal() {
            document.getElementById('admin-modal').classList.add('active');
            document.getElementById('admin-digit-1').focus();
            document.getElementById('admin-error').style.display = 'none';
            // Clear all inputs
            for (let i = 1; i <= 8; i++) {
                document.getElementById('admin-digit-' + i).value = '';
            }
        }
        
        function closeAdminModal() {
            document.getElementById('admin-modal').classList.remove('active');
            document.getElementById('admin-error').style.display = 'none';
        }
        
        function verifyAdminCode() {
            let code = '';
            for (let i = 1; i <= 8; i++) {
                const digit = document.getElementById('admin-digit-' + i).value;
                if (!digit) {
                    showAdminError('Please enter all 8 digits');
                    document.getElementById('admin-digit-' + i).focus();
                    return;
                }
                code += digit;
            }
            
            if (code === ADMIN_CODE) {
                closeAdminModal();
                performLogout();
            } else {
                showAdminError('Incorrect admin code. Please try again.');
                // Clear all inputs
                for (let i = 1; i <= 8; i++) {
                    document.getElementById('admin-digit-' + i).value = '';
                }
                document.getElementById('admin-digit-1').focus();
            }
        }
        
        function showAdminError(message) {
            const errorElement = document.getElementById('admin-error');
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        // Setup admin code input handlers
        const adminDigits = [];
        for (let i = 1; i <= 8; i++) {
            const input = document.getElementById('admin-digit-' + i);
            adminDigits.push(input);
            
            // Move to next input on digit entry
            input.addEventListener('input', function(e) {
                this.value = this.value.replace(/[^0-9]/g, '');
                
                if (this.value.length > 1) {
                    this.value = this.value.slice(0, 1);
                }
                
                if (this.value.length === 1 && i < 8) {
                    document.getElementById('admin-digit-' + (i + 1)).focus();
                }
            });
            
            // Handle backspace
            input.addEventListener('keydown', function(e) {
                if (e.key === 'Backspace' && this.value === '' && i > 1) {
                    document.getElementById('admin-digit-' + (i - 1)).focus();
                }
                
                // Submit on Enter key if on last digit
                if (e.key === 'Enter' && i === 8) {
                    verifyAdminCode();
                }
            });
            
            // Handle paste
            input.addEventListener('paste', function(e) {
                e.preventDefault();
                const pastedData = (e.clipboardData || window.clipboardData).getData('text');
                const digits = pastedData.replace(/[^0-9]/g, '').split('');
                
                digits.forEach((digit, idx) => {
                    if (i + idx <= 8) {
                        document.getElementById('admin-digit-' + (i + idx)).value = digit;
                    }
                });
                
                const nextEmptyIndex = i + digits.length;
                if (nextEmptyIndex <= 8) {
                    document.getElementById('admin-digit-' + nextEmptyIndex).focus();
                }
            });
            
            // Select all on focus
            input.addEventListener('focus', function() {
                this.select();
            });
            
            // Prevent non-numeric input
            input.addEventListener('keypress', function(e) {
                if (!/[0-9]/.test(e.key) && e.key !== 'Backspace' && e.key !== 'Delete' && e.key !== 'Enter') {
                    e.preventDefault();
                }
            });
        }
        
        // Close modal on Escape key
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeSidebar();
                closeAdminModal();
                closeLogoutConfirmation();
            }
        });
        
        // Close modals when clicking outside
        document.getElementById('admin-modal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeAdminModal();
            }
        });
        
        document.getElementById('logout-confirmation-modal').addEventListener('click', function(e) {
            if (e.target === this) {
                closeLogoutConfirmation();
            }
        });
        
        // Prevent page unload/close when active session exists (but allow logout and fingerprint setup)
        let allowNavigation = false;
        
        // Allow fingerprint setup links to navigate freely
        document.addEventListener('DOMContentLoaded', function() {
            document.querySelectorAll('a[href*="setup_fingerprint.php"]').forEach(link => {
                link.addEventListener('click', function() {
                    allowNavigation = true;
                });
            });
        });
        
        window.addEventListener('beforeunload', function(e) {
            if (hasActiveSession && !allowNavigation) {
                e.preventDefault();
                e.returnValue = '';
                return '';
            }
        });
        
        // Disable browser back button when active session exists
        if (hasActiveSession) {
            history.pushState(null, null, location.href);
            window.addEventListener('popstate', function() {
                history.pushState(null, null, location.href);
            });
        }
        
        // Disable right-click when active session exists
        if (hasActiveSession) {
            document.addEventListener('contextmenu', function(e) {
                e.preventDefault();
            });
        }
        
        // Disable common keyboard shortcuts for closing when active session exists
        if (hasActiveSession) {
            document.addEventListener('keydown', function(e) {
                // Disable Ctrl+W, Ctrl+Q, Alt+F4
                if ((e.ctrlKey && (e.key === 'w' || e.key === 'q')) || 
                    (e.altKey && e.key === 'F4')) {
                    e.preventDefault();
                    return false;
                }
            });
        }
        
        // Set overall attendance card color on page load
        window.addEventListener('load', function() {
            const overallCard = document.querySelector('.overall-attendance-card');
            const percentage = parseFloat(document.querySelector('.overall-radial-progress .percentage').textContent);
            
            overallCard.classList.remove('critical', 'warning', 'good', 'excellent');
            
            if (percentage < 75) {
                overallCard.classList.add('critical');
            } else if (percentage < 80) {
                overallCard.classList.add('warning');
            } else if (percentage < 85) {
                overallCard.classList.add('good');
            } else {
                overallCard.classList.add('excellent');
            }
        });
    </script>
</body>
</html>