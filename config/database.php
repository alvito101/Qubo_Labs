<?php
// Credentials can be provided through environment variables or config/database.local.php.
$databaseLocalFile = __DIR__ . '/database.local.php';
$databaseLocalSettings = is_file($databaseLocalFile) ? require $databaseLocalFile : [];
if (!is_array($databaseLocalSettings)) {
    $databaseLocalSettings = [];
}

$databaseSetting = static function ($environmentName, $settingName, $default = '') use ($databaseLocalSettings) {
    $environmentValue = getenv($environmentName);
    if ($environmentValue !== false && $environmentValue !== '') {
        return $environmentValue;
    }

    return isset($databaseLocalSettings[$settingName])
        ? $databaseLocalSettings[$settingName]
        : $default;
};

define('DB_HOST', $databaseSetting('QUBO_DB_HOST', 'host'));
define('DB_USER', $databaseSetting('QUBO_DB_USER', 'user'));
define('DB_PASS', $databaseSetting('QUBO_DB_PASS', 'pass'));
define('DB_NAME', $databaseSetting('QUBO_DB_NAME', 'name'));
define('DB_PORT', (int) $databaseSetting('QUBO_DB_PORT', 'port', 3306));

function getDBConnection() {
    if (DB_HOST === '' || DB_USER === '' || DB_NAME === '') {
        error_log('Qubo Labs database configuration is incomplete.');
        http_response_code(500);
        exit('The application database is not configured. Please contact the site administrator.');
    }

    mysqli_report(MYSQLI_REPORT_OFF);
    $conn = @new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, DB_PORT);

    if ($conn->connect_error) {
        error_log('Qubo Labs database connection failed: ' . $conn->connect_error);
        http_response_code(500);
        exit('The application could not connect to its database. Please contact the site administrator.');
    }

    if (!$conn->set_charset('utf8mb4')) {
        error_log('Qubo Labs could not set the database connection character set.');
        $conn->close();
        http_response_code(500);
        exit('The application could not initialize its database connection. Please contact the site administrator.');
    }

    return $conn;
}

function closeDBConnection($conn) {
    if ($conn) {
        $conn->close();
    }
}
