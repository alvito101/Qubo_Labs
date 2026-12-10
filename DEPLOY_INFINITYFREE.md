# Deploy Qubo Labs on InfinityFree

Qubo Labs is a PHP + MySQL application. InfinityFree can host the PHP files and MySQL database, but the application should currently be treated as a **demo only**. See the security blockers below before putting real student or attendance data online.

## Before you deploy

- The current login code compares passwords as plain text, and the SQL dump contains sample student records with plain-text passwords. Do not import those accounts into a public site or use real account passwords until authentication is hardened and the sample records are removed/replaced.
- The fingerprint/WebAuthn completion endpoint explicitly does not verify the browser's authentication signature. Do not rely on fingerprint sign-in for access control until it has been replaced with a proper server-side WebAuthn implementation.
- The current app has not been audited for production privacy/security or tested against InfinityFree's exact PHP/MySQL configuration. Use dummy accounts and dummy attendance records while testing.
- Database credentials that were previously placed in source code may remain in Git history or backups. Rotate any such credentials before deployment; changing the current file alone does not remove historical copies.

## 1. Create the hosting account and site

1. Create an InfinityFree account and add a domain or an InfinityFree subdomain in its client area.
2. Open the hosting control panel and note the FTP hostname, FTP username, FTP password, and website directory. The document root is typically `htdocs`.
3. In the control panel, create a MySQL database. Copy the exact database hostname, database name, username, and password shown there. The database hostname is not necessarily `localhost`.

## 2. Upload the PHP application

1. Connect using the FTP details from the control panel (for example, with FileZilla), or use the panel's file manager.
2. Upload the **contents** of this project into `htdocs` so that `htdocs/index.php` exists. Do not upload the project as a nested folder unless you want the site URL to include that folder name.
3. Include the `api`, `assets`, `config`, `includes`, `qr_codes`, `qr_frames`, `sql_schemas`, `staff`, and `student` directories, along with the root PHP files and `.htaccess` files. Do not upload local editor files or a populated `config/database.local.php` through a public repository.

## 3. Configure database credentials

1. In `htdocs/config`, copy `database.local.example.php` to `database.local.php`.
2. Edit `database.local.php` and replace the example host, username, password, and database name with the exact MySQL values from the control panel. Leave the port at `3306` unless InfinityFree gives you a different one.
3. The local credentials file is excluded by `.gitignore` and direct web requests to `config/` are denied by its `.htaccess`. Keep a separate secure backup; never put real credentials in Git or share them in screenshots.
4. You can alternatively configure `QUBO_DB_HOST`, `QUBO_DB_USER`, `QUBO_DB_PASS`, `QUBO_DB_NAME`, and optionally `QUBO_DB_PORT` as server environment variables if your hosting setup supports them. The local file is the simpler option on shared hosting.

The app now shows a generic database error to visitors and writes connection details to the PHP error log instead of exposing connection failures in the page.

## 4. Create and populate the database

1. Open phpMyAdmin from the hosting control panel and select the newly created database.
2. Review `sql_schemas/qubo_labs.sql` before importing it. It contains bundled sample data, including student names and plain-text login passwords. Remove or replace the sample `students`, `staff`, and attendance-related records with authorized test data; do not load real data until the authentication issues above are fixed. Keep the class, subject, hall, and seat records only if they match your setup and your printed seat QR codes.
3. Import the reviewed SQL file through phpMyAdmin. The view definition has been adjusted to use `SQL SECURITY INVOKER` rather than a local `root@localhost` definer, which is more portable to shared hosting.
4. If the import reports a SQL error, capture the exact statement and error from phpMyAdmin. Shared hosting can restrict database features; do not grant elevated privileges to work around that restriction.

## 5. Enable HTTPS and test

1. Enable SSL/HTTPS for the site using the hosting control panel's current SSL instructions. Wait until the certificate is active before forcing HTTPS.
2. Open the HTTPS site and test the landing page, student and staff sign-in, session creation, QR scan, manual attendance fallback, live staff view, and report download using dummy accounts.
3. QR camera access requires HTTPS (except on localhost). If scanning fails, check the browser's camera permission and whether the scanner's JavaScript dependency can load.
4. Register fingerprint/WebAuthn only after HTTPS is active and the server-side signature-verification flaw has been fixed. WebAuthn credentials are tied to the site's hostname, so changing domains later means registering them again.
5. Verify that visiting `/config/`, `/includes/`, and `/sql_schemas/` directly returns `403 Forbidden`. If it does not, stop and ask the host how to enable directory-level `.htaccess` access rules.

## 6. Go live carefully

- Replace all demo accounts with unique, securely hashed credentials after upgrading the authentication code.
- Do not use real student information until password hashing, WebAuthn verification, authorization, and privacy requirements are addressed and tested.
- Keep database backups somewhere private and outside `htdocs`. Free hosting is best suited to demos or low-risk projects; review the provider's current limits, availability, backup policy, and acceptable-use terms before relying on it for attendance records.
- To update the site, back up the files and database first, upload changed application files, and avoid overwriting `config/database.local.php`.
