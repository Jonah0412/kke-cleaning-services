<?php
// Receives the quotation form from the website and saves it as one row in an Excel-readable CSV file.
require __DIR__ . '/common.php';

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function reply(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body);
    exit;
}

// 1. The website asks "is the form server here?" before using it.
if ($_SERVER['REQUEST_METHOD'] === 'GET' && isset($_GET['ping'])) {
    reply(200, ['ok' => true, 'service' => 'kke-enquiries']);
}
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    reply(405, ['ok' => false, 'error' => 'Use the quotation form on the website.']);
}

// 2. Only accept requests sent by pages on this same website.
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '' && parse_url($origin, PHP_URL_HOST) !== explode(':', $_SERVER['HTTP_HOST'])[0]) {
    reply(403, ['ok' => false, 'error' => 'Request not allowed.']);
}

// 3. Spam trap: real visitors never fill the hidden "website" box.
if (!empty($_POST['website'])) {
    reply(200, ['ok' => true]);
}

// 4. Clean and check every field (the browser checks too, but the server must never trust it).
$data = [];
foreach (array_keys(FIELDS) as $key) {
    $data[$key] = clean($_POST[$key] ?? '', $key === 'notes' ? 800 : 120);
}
foreach (REQUIRED as $key) {
    if ($data[$key] === '') {
        reply(422, ['ok' => false, 'error' => FIELDS[$key] . ' is required.']);
    }
}
$looksEmail = filter_var($data['contact'], FILTER_VALIDATE_EMAIL) !== false;
$looksPhone = strlen(preg_replace('/\D/', '', $data['contact'])) >= 8;
if (!$looksEmail && !$looksPhone) {
    reply(422, ['ok' => false, 'error' => 'Enter a valid email address or phone number.']);
}
if (empty($_POST['consent'])) {
    reply(422, ['ok' => false, 'error' => 'Consent is required.']);
}

// Save the readable service name, and refuse anything that is not on the list.
if (!isset(SERVICES[$data['service']])) {
    reply(422, ['ok' => false, 'error' => 'Choose a service from the list.']);
}
$data['service'] = SERVICES[$data['service']];

// 5. Save one row. The file is locked so two people sending at once cannot mix their rows.
$config = load_config();
date_default_timezone_set('Asia/Kuala_Lumpur');
$reference = 'KKE-' . date('ymd-His') . '-' . substr(bin2hex(random_bytes(2)), 0, 3);

$handle = fopen($config['data_file'], 'a+');
if ($handle === false || !flock($handle, LOCK_EX)) {
    reply(500, ['ok' => false, 'error' => 'Could not save. Please use WhatsApp or email.']);
}
fseek($handle, 0, SEEK_END);
if (ftell($handle) === 0) {
    fwrite($handle, "\xEF\xBB\xBF"); // tells Excel the file is UTF-8
    fputcsv($handle, array_merge(['Reference', 'Date received'], array_values(FIELDS)), ',', '"', '\\');
}
$row = [$reference, date('Y-m-d H:i')];
foreach (array_keys(FIELDS) as $key) {
    $row[] = excel_safe($data[$key]);
}
fputcsv($handle, $row, ',', '"', '\\');
fflush($handle);
flock($handle, LOCK_UN);
fclose($handle);

// 6. Optional email notice.
if (!empty($config['notify_email'])) {
    @mail($config['notify_email'], "New quotation request $reference", implode("\n", $row));
}

reply(200, ['ok' => true, 'reference' => $reference]);
