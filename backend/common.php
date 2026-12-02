<?php
// Shared helpers for submit.php and admin.php.

date_default_timezone_set('Asia/Kuala_Lumpur');

const FIELDS = [
    // form field name => column title in Excel
    'service'    => 'Service',
    'site-type'  => 'Property / site type',
    'site-size'  => 'Site size / rooms',
    'location'   => 'Location / area',
    'schedule'   => 'Preferred schedule',
    'start-date' => 'Target start date',
    'notes'      => 'Site notes',
    'name'       => 'Name / company',
    'contact'    => 'Phone / email',
];

const SERVICES = [
    'office' => 'Office cleaning',
    'factory' => 'Factory cleaning',
    'post-renovation' => 'Post-renovation',
    'deep' => 'Deep cleaning',
    'house' => 'House cleaning',
];

const REQUIRED = ['service', 'site-type', 'location', 'schedule', 'name', 'contact'];

function load_config(): array
{
    $own = __DIR__ . '/config.php';
    return require (is_file($own) ? $own : __DIR__ . '/config.sample.php');
}

// Trim, remove control characters and limit the length of one submitted value.
function clean($value, int $limit): string
{
    $value = trim((string) $value);
    $value = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $value) ?? '';
    return function_exists('mb_substr') ? mb_substr($value, 0, $limit) : substr($value, 0, $limit);
}

// Excel treats cells starting with = + - @ as formulas. Add a quote so they stay plain text.
// Phone numbers get an invisible tab instead, so Excel keeps the leading 0 or +.
function excel_safe(string $value): string
{
    if (preg_match('/^\+?[0-9][0-9 ()-]{5,}$/', $value)) {
        return "\t" . $value;
    }
    return ($value !== '' && strpos("=+-@\t\r", $value[0]) !== false) ? "'" . $value : $value;
}

// Read every saved enquiry, newest first.
function read_enquiries(string $file): array
{
    if (!is_file($file) || ($handle = fopen($file, 'r')) === false) {
        return [[], []];
    }
    $rows = [];
    while (($row = fgetcsv($handle, 0, ',', '"', '\\')) !== false) {
        $rows[] = $row;
    }
    fclose($handle);
    if (!$rows) {
        return [[], []];
    }
    $header = array_shift($rows);
    $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', $header[0]);
    return [$header, array_reverse($rows)];
}
