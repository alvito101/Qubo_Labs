<?php
require_once 'includes/session.php';

if (isLoggedIn()) {
    if (isStudent()) {
        header('Location: student/index.php');
        exit();
    }

    if (isStaff()) {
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
    <meta name="theme-color" content="#f7f8fc">
    <meta name="description" content="Qubo Labs makes classroom attendance easier with seat-based QR check-ins, peer verification, and live staff reporting.">
    <title>Qubo Labs — Attendance that adds up</title>
    <link rel="stylesheet" href="assets/css/style.css">
</head>
<body class="qubo-landing">
    <header class="site-nav">
        <a class="brand" href="index.php" aria-label="Qubo Labs home">
            <span class="brand-mark" aria-hidden="true">q</span>
            <span>qubo<span class="brand-light">labs</span></span>
        </a>
        <nav class="site-nav-links" aria-label="Main navigation">
            <a href="#how-it-works">How it works</a>
            <a href="#for-everyone">For everyone</a>
            <a href="#questions">FAQs</a>
        </nav>
        <div class="site-nav-actions">
            <a class="nav-login" href="login.php?type=staff">Staff sign in</a>
            <a class="button button-small" href="login.php?type=student">Student sign in <span aria-hidden="true">↗</span></a>
        </div>
    </header>

    <main>
        <section class="hero-section">
            <div class="hero-copy">
                <div class="eyebrow"><span class="eyebrow-dot"></span> A smarter way to take attendance</div>
                <h1>Goodbye roll call.<br><span>Hello, class.</span></h1>
                <p class="hero-lede">Qubo Labs turns a room full of students into a clear, live attendance record — with seat QR codes, quick verification, and less time spent calling names.</p>
                <div class="hero-actions">
                    <a class="button" href="login.php?type=student">Get started <span aria-hidden="true">↗</span></a>
                    <a class="text-link" href="#how-it-works">See how it works <span aria-hidden="true">↓</span></a>
                </div>
                <div class="hero-note"><span class="note-check" aria-hidden="true">✓</span> Built for real classrooms, lecture halls, and seminars.</div>
            </div>

            <div class="hero-visual" aria-label="Illustration of a live attendance session">
                <div class="visual-orbit orbit-one"></div>
                <div class="visual-orbit orbit-two"></div>
                <div class="attendance-window">
                    <div class="window-topbar">
                        <div class="window-dots" aria-hidden="true"><i></i><i></i><i></i></div>
                        <span>LIVE SESSION</span>
                        <span class="live-pill"><i></i> LIVE</span>
                    </div>
                    <div class="window-content">
                        <div class="session-heading">
                            <div><span class="mini-label">TODAY · 10:30 AM</span><h2>Computer Networks</h2><p>Seminar Hall 1 · Class CSE A</p></div>
                            <span class="session-icon" aria-hidden="true">⌁</span>
                        </div>
                        <div class="attendance-progress"><div><span>Attendance captured</span><strong>28 <small>/ 36</small></strong></div><div class="progress-track"><span></span></div><div class="progress-foot"><span>78% checked in</span><span>8 remaining</span></div></div>
                        <div class="seat-map" aria-label="Illustrative seating map">
                            <div class="seat-row"><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-empty"></i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i></div>
                            <div class="seat-row"><i class="seat seat-done">✓</i><i class="seat seat-pending">•</i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-empty"></i><i class="seat seat-done">✓</i></div>
                            <div class="seat-row"><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-done">✓</i><i class="seat seat-pending">•</i></div>
                        </div>
                        <div class="window-bottom"><span><b class="legend-dot legend-verified"></b> Verified</span><span><b class="legend-dot legend-waiting"></b> Waiting</span><span><b class="legend-dot legend-empty"></b> Empty</span></div>
                    </div>
                </div>
                <div class="floating-card floating-scan"><span class="float-icon scan-icon" aria-hidden="true">▦</span><span><b>Seat scanned</b><small>Check-in received</small></span><span class="float-check" aria-hidden="true">✓</span></div>
                <div class="floating-card floating-verified"><span class="avatar-stack" aria-hidden="true"><i>Q</i><i>L</i></span><span><b>Peer verified</b><small>Attendance confirmed</small></span></div>
                <div class="visual-caption"><span class="caption-line"></span> A class, at a glance.</div>
            </div>
        </section>

        <section class="proof-strip" aria-label="Platform highlights">
            <p>One simple flow for the whole room</p>
            <div><span><b>01</b> Start a session</span><span><b>02</b> Scan a seat</span><span><b>03</b> Verify & review</span></div>
        </section>

        <section class="how-section section-wrap" id="how-it-works">
            <div class="section-heading">
                <div class="eyebrow"><span class="eyebrow-dot"></span> How Qubo Labs works</div>
                <h2>From first scan to<br>final attendance.</h2>
                <p>Qubo Labs connects a staff-led session to the seats in your venue. Here’s what happens from start to finish.</p>
            </div>
            <div class="steps-grid">
                <article class="step-card"><span class="step-number">01</span><div class="step-visual step-session"><span class="step-symbol">＋</span><div class="step-lines"><i></i><i></i><i></i></div><span class="step-tag">SESSION OPEN</span></div><h3>Staff opens a session</h3><p>A staff member signs in, chooses the class, subject, and hall, then starts an attendance session. The live view is ready to follow check-ins.</p></article>
                <article class="step-card"><span class="step-number">02</span><div class="step-visual step-qr"><span class="qr-frame"><i></i><i></i><i></i><b>Q</b></span><span class="scan-beam"></span><span class="step-tag">SEAT LINKED</span></div><h3>Students scan their seat</h3><p>Students sign in and scan the QR code assigned to their seat. Qubo Labs matches that scan to the active class session and seat.</p></article>
                <article class="step-card"><span class="step-number">03</span><div class="step-visual step-check"><span class="check-ring">✓</span><span class="check-spark spark-one">✦</span><span class="check-spark spark-two">✦</span><span class="step-tag">CHECK-IN RECORDED</span></div><h3>Attendance is verified</h3><p>Students confirm nearby check-ins using the short verification codes shown in the session. If scanning isn’t possible, a manual seat option is available.</p></article>
                <article class="step-card"><span class="step-number">04</span><div class="step-visual step-report"><div class="report-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span class="report-line"></span><span class="step-tag">LIVE OVERVIEW</span></div><h3>Staff reviews the room</h3><p>Staff can follow attendance and verification in the live seating view, handle exceptions, end the session, and download an attendance report.</p></article>
            </div>
        </section>

        <section class="audience-section" id="for-everyone">
            <div class="audience-inner section-wrap">
                <div class="audience-intro"><div class="eyebrow eyebrow-light"><span class="eyebrow-dot"></span> Made for both sides</div><h2>Less admin.<br>More class.</h2><p>Students get a clear check-in. Staff get a room-wide view. Everyone knows where attendance stands.</p><a class="audience-link" href="login.php?type=staff">Choose your sign-in <span aria-hidden="true">↗</span></a></div>
                <article class="audience-card"><div class="audience-icon student-icon" aria-hidden="true">↗</div><span class="audience-kicker">FOR STUDENTS</span><h3>Check in and get back to learning.</h3><p>Scan your assigned seat QR code, see your attendance status, and complete nearby peer verification when prompted. Use the manual seat flow as an alternative.</p><ul><li><span>✓</span> QR seat check-in</li><li><span>✓</span> Peer verification codes</li><li><span>✓</span> Attendance and subject summaries</li></ul><a href="login.php?type=student">Student sign in <span aria-hidden="true">→</span></a></article>
                <article class="audience-card"><div class="audience-icon staff-icon" aria-hidden="true">⌁</div><span class="audience-kicker">FOR STAFF</span><h3>See the whole room in real time.</h3><p>Start sessions by subject, class, and hall. Watch check-ins appear on the seating layout and review who is present before closing out.</p><ul><li><span>✓</span> Live attendance and seat map</li><li><span>✓</span> Manual verification controls</li><li><span>✓</span> Downloadable session report</li></ul><a href="login.php?type=staff">Staff sign in <span aria-hidden="true">→</span></a></article>
            </div>
        </section>

        <section class="faq-section section-wrap" id="questions">
            <div class="faq-heading"><div class="eyebrow"><span class="eyebrow-dot"></span> A few quick answers</div><h2>Good to know.</h2></div>
            <div class="faq-list">
                <details><summary>How does the seat QR check-in work?<span aria-hidden="true">＋</span></summary><p>Each seat has a QR code associated with its hall and seat record. During an active session, a signed-in student scans their seat’s code to submit a check-in for that class session.</p></details>
                <details><summary>Why is there a verification step?<span aria-hidden="true">＋</span></summary><p>After check-in, the app can ask students to confirm nearby attendance using short codes. This adds a peer-confirmation step, while staff can review live records and handle cases that need manual attention.</p></details>
                <details><summary>What if a student can’t scan a QR code?<span aria-hidden="true">＋</span></summary><p>The student interface includes a manual seat-submission flow, and staff can review or mark attendance from the live session tools.</p></details>
                <details><summary>Does Qubo Labs work on a phone?<span aria-hidden="true">＋</span></summary><p>The interface is responsive and the QR scanner uses the device camera. Camera access requires the site to be served over HTTPS and permission from the browser.</p></details>
            </div>
        </section>

        <section class="final-cta"><div class="cta-orb cta-orb-one"></div><div class="cta-orb cta-orb-two"></div><div class="eyebrow eyebrow-light"><span class="eyebrow-dot"></span> Your next class, made simpler</div><h2>Make every check-in<br>count.</h2><p>Sign in to Qubo Labs and get your next attendance session moving.</p><div class="cta-actions"><a class="button button-white" href="login.php?type=student">Student sign in <span aria-hidden="true">↗</span></a><a class="cta-staff-link" href="login.php?type=staff">Staff sign in <span aria-hidden="true">→</span></a></div></section>
    </main>

    <footer class="site-footer"><a class="brand footer-brand" href="index.php"><span class="brand-mark" aria-hidden="true">q</span><span>qubo<span class="brand-light">labs</span></span></a><p>Thoughtful attendance for classrooms that keep moving.</p><span class="footer-copy">© <?php echo date('Y'); ?> Qubo Labs</span></footer>
</body>
</html>
