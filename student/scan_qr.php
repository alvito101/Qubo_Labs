<?php 
require_once '../includes/session.php';
require_once '../includes/functions.php';
requireStudent();

$session_id = $_GET['session_id'] ?? 0;
$student_id = $_SESSION['user_id'];
$class_id = $_SESSION['class_id'];

// Verify session is active
$active_session = getActiveSession($class_id);
if (!$active_session || $active_session['session_id'] != $session_id) {
    header('Location: index.php');
    exit();
}

// Check if already marked
if (hasMarkedAttendance($session_id, $student_id)) {
    header('Location: index.php');
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Scan QR Code - Qubo Labs</title>
    <link rel="stylesheet" href="../assets/css/style.css">
    <style>
        /* 
        SHARED STYLES - Paste this in <style> tag in BOTH files:
        - student/scan_qr.php
        - student/verify_code.php
        */

        /* Alternative Options (for scan_qr.php) */
        .alternative-options {
            display: flex;
            gap: 12px;
            justify-content: center;
            margin-top: 20px;
            flex-wrap: wrap;
        }

        .btn-alternative {
            padding: 12px 20px;
            border: 2px solid var(--primary);
            background: white;
            color: var(--primary);
            border-radius: 8px;
            font-size: 13px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
        }

        .btn-alternative:hover {
            background: var(--primary);
            color: white;
            transform: translateY(-1px);
        }

        /* Modal Styles (for scan_qr.php) */
        .modal-overlay {
            display: none;
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 1000;
            justify-content: center;
            align-items: center;
            padding: 20px;
        }

        .modal-overlay.active {
            display: flex;
        }

        .modal-content {
            background: white;
            padding: 40px;
            border-radius: 12px;
            max-width: 500px;
            width: 90%;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
            max-height: 90vh;
            overflow-y: auto;
        }

        .modal-content h2 {
            color: var(--text-primary);
            margin-bottom: 20px;
            font-size: 22px;
            font-weight: 800;
        }

        .modal-content p {
            color: var(--text-secondary);
            margin-bottom: 20px;
            line-height: 1.6;
        }

        .seat-input {
            width: 100%;
            padding: 14px;
            border: 2px solid var(--border);
            border-radius: 8px;
            font-size: 20px;
            font-weight: 700;
            text-align: center;
            text-transform: uppercase;
            margin-bottom: 20px;
            letter-spacing: 2px;
            font-family: 'DM Sans', sans-serif;
            outline: none;
        }

        .seat-input:focus {
            outline: none;
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
        }

        .modal-buttons {
            display: flex;
            gap: 12px;
        }

        .btn-modal {
            flex: 1;
            padding: 14px;
            border: none;
            border-radius: 8px;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.2s;
            font-family: 'DM Sans', sans-serif;
        }

        .btn-modal-primary {
            background: var(--primary);
            color: white;
        }

        .btn-modal-primary:hover {
            background: var(--primary-dark);
            transform: translateY(-1px);
        }

        .btn-modal-secondary {
            background: var(--secondary);
            color: white;
        }

        .btn-modal-secondary:hover {
            background: #475569;
        }

        .confirmation-message {
            background: #fffbeb;
            border: 2px solid #fbbf24;
            padding: 20px;
            border-radius: 8px;
            margin-bottom: 20px;
        }

        .confirmation-message strong {
            color: #92400e;
            display: block;
            margin-bottom: 10px;
            font-size: 16px;
        }

        /* Code Input Group (for verify_code.php) */
        .code-input-group {
            display: flex;
            gap: 12px;
            justify-content: center;
            margin: 20px 0;
            flex-wrap: wrap;
        }

        .code-digit-input {
            width: 60px;
            height: 70px;
            padding: 0;
            font-size: 36px;
            text-align: center;
            border: 2px solid var(--border);
            border-radius: 10px;
            font-family: 'DM Sans', sans-serif;
            font-weight: 800;
            background: white;
            color: var(--text-primary);
            outline: none;
            transition: all 0.2s;
        }

        .code-digit-input:focus {
            border-color: var(--primary);
            box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
            transform: scale(1.05);
        }

        .code-digit-input:disabled {
            background: #f1f5f9;
            cursor: not-allowed;
        }

        .code-digit-input::-webkit-outer-spin-button,
        .code-digit-input::-webkit-inner-spin-button {
            -webkit-appearance: none;
            margin: 0;
        }

        .code-digit-input[type=number] {
            -moz-appearance: textfield;
        }

        /* Mobile Responsive - Tablets */
        @media (max-width: 768px) {
            .alternative-options {
                flex-direction: column;
                gap: 10px;
            }
            
            .btn-alternative {
                width: 100%;
                padding: 11px 18px;
                font-size: 12px;
            }
            
            .modal-content {
                padding: 30px 20px;
                width: 95%;
            }
            
            .modal-content h2 {
                font-size: 20px;
                margin-bottom: 16px;
            }
            
            .modal-content p {
                font-size: 14px;
                margin-bottom: 16px;
            }
            
            .seat-input {
                padding: 13px;
                font-size: 18px;
                letter-spacing: 1.5px;
                margin-bottom: 16px;
            }
            
            .modal-buttons {
                flex-direction: column;
                gap: 10px;
            }
            
            .btn-modal {
                width: 100%;
                padding: 13px;
                font-size: 13px;
            }
            
            .confirmation-message {
                padding: 16px;
                margin-bottom: 16px;
            }
            
            .confirmation-message strong {
                font-size: 15px;
                margin-bottom: 8px;
            }
            
            .code-input-group {
                gap: 10px;
            }
            
            .code-digit-input {
                width: 50px;
                height: 60px;
                font-size: 30px;
            }
        }

        /* Mobile Responsive - Small Phones */
        @media (max-width: 480px) {
            .alternative-options {
                gap: 8px;
            }
            
            .btn-alternative {
                padding: 10px 16px;
                font-size: 11px;
            }
            
            .modal-content {
                padding: 24px 16px;
            }
            
            .modal-content h2 {
                font-size: 18px;
                margin-bottom: 14px;
            }
            
            .modal-content p {
                font-size: 13px;
                margin-bottom: 14px;
            }
            
            .seat-input {
                padding: 12px;
                font-size: 16px;
                letter-spacing: 1px;
                margin-bottom: 14px;
            }
            
            .btn-modal {
                padding: 12px;
                font-size: 12px;
            }
            
            .confirmation-message {
                padding: 14px;
                margin-bottom: 14px;
            }
            
            .confirmation-message strong {
                font-size: 14px;
                margin-bottom: 6px;
            }
            
            .code-input-group {
                gap: 8px;
            }
            
            .code-digit-input {
                width: 45px;
                height: 55px;
                font-size: 26px;
            }
        }

        /* Mobile Responsive - Extra Small Phones */
        @media (max-width: 360px) {
            .modal-content {
                padding: 20px 14px;
            }
            
            .modal-content h2 {
                font-size: 16px;
            }
            
            .seat-input {
                padding: 11px;
                font-size: 15px;
            }
            
            .code-digit-input {
                width: 40px;
                height: 50px;
                font-size: 24px;
            }
            
            .confirmation-message {
                padding: 12px;
            }
            
            .confirmation-message strong {
                font-size: 13px;
            }
        }

        /* Landscape orientation adjustments */
        @media (max-height: 500px) and (orientation: landscape) {
            .modal-content {
                max-height: 85vh;
                overflow-y: auto;
                padding: 20px;
            }
            
            .code-input-group {
                margin: 16px 0;
            }
            
            .code-digit-input {
                width: 45px;
                height: 55px;
                font-size: 28px;
            }
            
            .modal-content h2 {
                font-size: 18px;
                margin-bottom: 12px;
            }
            
            .modal-content p {
                font-size: 13px;
                margin-bottom: 12px;
            }
        }

        /* Touch device improvements */
        @media (hover: none) and (pointer: coarse) {
            .btn-alternative,
            .btn-modal,
            .code-digit-input {
                min-height: 44px; /* iOS touch target recommendation */
            }
            
            .code-digit-input {
                font-size: 32px; /* Larger for easier input on touch */
            }
        }
    </style>
</head>
<body>
    <div class="navbar">
        <div class="nav-brand">Qubo Labs - Scan QR</div>
        <div class="nav-user">
            <a href="index.php" class="btn btn-sm">← Back</a>
        </div>
    </div>
    
    <div class="container">
        <div class="scan-container">
            <h1>Scan Your Seat QR Code</h1>
            <p class="instruction">Point your camera at the QR code on your seat</p>
            
            <div id="qr-reader"></div>
            <div id="qr-reader-results"></div>
            
            <div class="alternative-options">
                <button class="btn-alternative" onclick="showManualSeatModal()">
                    🚫 Not Working?
                </button>
                <button class="btn-alternative" onclick="showNoQRModal()">
                    ❌ No QR Code
                </button>
            </div>
        </div>
    </div>
    
    <!-- Manual Seat Entry Modal -->
    <div id="manual-seat-modal" class="modal-overlay">
        <div class="modal-content">
            <h2>Enter Your Seat Number</h2>
            <p>Since the QR code isn't working, please enter your seat number manually.</p>
            <input type="text" 
                   id="manual-seat-input" 
                   class="seat-input" 
                   placeholder="Enter"
                   maxlength="5">
            <p style="font-size: 12px; color: #64748b; margin-bottom: 20px;">
                Your seat number should be visible on your seat (e.g., A1, B10, C16)
            </p>
            <div class="modal-buttons">
                <button class="btn-modal btn-modal-secondary" onclick="closeModal('manual-seat-modal')">
                    Cancel
                </button>
                <button class="btn-modal btn-modal-primary" onclick="submitManualSeat()">
                    Send
                </button>
            </div>
        </div>
    </div>
    
    <!-- No QR Available Modal -->
    <div id="no-qr-modal" class="modal-overlay">
        <div class="modal-content">
            <h2>No QR Code Available</h2>
            <div class="confirmation-message">
                <strong>⚠️ Important Notice</strong>
                Kindly let your staff know you are present. Your presence will be monitored within the hall. Wait for your attendance to be verified by the staff!
            </div>
            <p>Your attendance will be marked as present but will need manual verification from your instructor.</p>
            <div class="modal-buttons">
                <button class="btn-modal btn-modal-secondary" onclick="closeModal('no-qr-modal')">
                    Cancel
                </button>
                <button class="btn-modal btn-modal-primary" onclick="submitNoQR()">
                    Send for Verification
                </button>
            </div>
        </div>
    </div>
    
    <script src="https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js"></script>
    <script>
        const sessionId = <?php echo $session_id; ?>;
        let html5QrcodeScanner;
        
        function onScanSuccess(decodedText, decodedResult) {
            // Stop scanning
            html5QrcodeScanner.clear();
            
            // Submit the scanned QR code
            submitQRCode(decodedText);
        }
        
        function onScanError(errorMessage) {
            // Handle scan error silently
        }
        
        html5QrcodeScanner = new Html5QrcodeScanner(
            "qr-reader", 
            { 
                fps: 10,
                qrbox: 250,
                aspectRatio: 1.0,
                supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA]
            }
        );
        html5QrcodeScanner.render(onScanSuccess, onScanError);
        
        function submitQRCode(qrCode) {
            fetch('../api/submit_scan.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: sessionId,
                    qr_code: qrCode
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    window.location.href = 'verify_code.php?session_id=' + sessionId;
                } else {
                    alert('Error: ' + data.message);
                    html5QrcodeScanner.render(onScanSuccess, onScanError);
                }
            })
            .catch(error => {
                alert('Error submitting QR code. Please try again.');
                html5QrcodeScanner.render(onScanSuccess, onScanError);
            });
        }
        
        function showManualSeatModal() {
            if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(err => console.log(err));
            }
            document.getElementById('manual-seat-modal').classList.add('active');
            document.getElementById('manual-seat-input').focus();
        }
        
        function showNoQRModal() {
            if (html5QrcodeScanner) {
                html5QrcodeScanner.clear().catch(err => console.log(err));
            }
            document.getElementById('no-qr-modal').classList.add('active');
        }
        
        function closeModal(modalId) {
            document.getElementById(modalId).classList.remove('active');
            // Restart scanner
            html5QrcodeScanner.render(onScanSuccess, onScanError);
        }
        
        function submitManualSeat() {
            const seatNumber = document.getElementById('manual-seat-input').value.trim().toUpperCase();
            
            if (!seatNumber) {
                alert('Please enter your seat number');
                return;
            }
            
            // Validate seat format (e.g., A1, B10, C16)
            if (!/^[A-E]\d{1,2}$/.test(seatNumber)) {
                alert('Please enter a valid seat number (e.g., A1, B10, C16)');
                return;
            }
            
            fetch('../api/submit_manual_seat.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: sessionId,
                    seat_number: seatNumber,
                    entry_type: 'manual_seat'
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Attendance marked! Please wait for staff verification.');
                    window.location.href = 'index.php';
                } else {
                    alert('Error: ' + data.message);
                }
            })
            .catch(error => {
                alert('Error submitting attendance. Please try again.');
            });
        }
        
        function submitNoQR() {
            fetch('../api/submit_manual_seat.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    session_id: sessionId,
                    seat_number: null,
                    entry_type: 'no_qr'
                })
            })
            .then(response => response.json())
            .then(data => {
                if (data.success) {
                    alert('Your presence has been recorded! Please wait for staff verification.');
                    window.location.href = 'index.php';
                } else {
                    alert('Error: ' + data.message);
                }
            })
            .catch(error => {
                alert('Error submitting attendance. Please try again.');
            });
        }
        
        // Auto-uppercase input
        document.getElementById('manual-seat-input').addEventListener('input', function(e) {
            this.value = this.value.toUpperCase();
        });
    </script>
</body>
</html>