<?php
// Records page: sign in, view every enquiry and download the Excel file.
require __DIR__ . '/common.php';

session_set_cookie_params(['httponly' => true, 'samesite' => 'Strict']);
session_start();
header('X-Frame-Options: DENY');
header('Cache-Control: no-store');

$config = load_config();
$password = (string) $config['admin_password'];
$unset = $password === '' || $password === 'change-this-password' || strlen($password) < 8;
$error = '';

if (isset($_POST['logout'])) {
    $_SESSION = [];
    session_destroy();
    header('Location: admin.php');
    exit;
}
if (!$unset && isset($_POST['password'])) {
    if (hash_equals($password, (string) $_POST['password'])) {
        session_regenerate_id(true);
        $_SESSION['kke_admin'] = true;
        header('Location: admin.php');
        exit;
    }
    sleep(1); // slows down guessing
    $error = 'Wrong password.';
}
$signedIn = !$unset && !empty($_SESSION['kke_admin']);

if ($signedIn && isset($_GET['download']) && is_file($config['data_file'])) {
    header('Content-Type: text/csv; charset=utf-8');
    header('Content-Disposition: attachment; filename="kke-enquiries-' . date('Y-m-d') . '.csv"');
    readfile($config['data_file']);
    exit;
}

function h($text): string
{
    return htmlspecialchars((string) $text, ENT_QUOTES, 'UTF-8');
}
[$header, $rows] = $signedIn ? read_enquiries($config['data_file']) : [[], []];
?>
<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>Enquiry records | KKE Cleaning Services</title>
<style>
  body { margin: 0; padding: 24px; font: 14px/1.55 "Open Sans", Arial, sans-serif; color: #0b2348; background: #f4f6f2; }
  main { max-width: 1200px; margin: 0 auto; }
  h1 { font-size: 24px; margin: 0 0 16px; }
  .card { background: #fff; border: 1px solid #d8e0dc; border-radius: 14px; padding: 20px; }
  .bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin-bottom: 16px; }
  input[type=password] { min-height: 44px; padding: 0 12px; border: 1px solid #d8e0dc; border-radius: 10px; font: inherit; }
  button, .button { min-height: 44px; padding: 0 20px; display: inline-flex; align-items: center; border: 0; border-radius: 999px; background: #0b2348; color: #fff; font: 700 13px/1 inherit; text-decoration: none; cursor: pointer; }
  .button { background: #10795a; }
  .scroll { overflow-x: auto; }
  table { border-collapse: collapse; width: 100%; min-width: 900px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #e5ebe8; text-align: left; vertical-align: top; }
  th { background: #e7f2ed; font-size: 13px; }
  .error { color: #b3261e; }
</style>
</head>
<body>
<main>
  <h1>Enquiry records</h1>
  <?php if ($unset): ?>
    <div class="card"><p>Set a password first: copy <code>backend/config.sample.php</code> to <code>backend/config.php</code> and change <code>admin_password</code> (at least 8 characters).</p></div>
  <?php elseif (!$signedIn): ?>
    <form class="card bar" method="post">
      <label for="password">Password</label>
      <input id="password" type="password" name="password" required autocomplete="current-password">
      <button type="submit">Sign in</button>
      <?php if ($error): ?><span class="error" role="alert"><?= h($error) ?></span><?php endif; ?>
    </form>
  <?php else: ?>
    <div class="bar">
      <strong><?= count($rows) ?> enquiries</strong>
      <?php if ($rows): ?><a class="button" href="admin.php?download=1">Download for Excel</a><?php endif; ?>
      <form method="post"><button name="logout" value="1">Sign out</button></form>
    </div>
    <div class="card scroll">
      <?php if (!$rows): ?>
        <p>No enquiries yet. Send one from the Contact page, then refresh.</p>
      <?php else: ?>
        <table>
          <thead><tr><?php foreach ($header as $title): ?><th scope="col"><?= h($title) ?></th><?php endforeach; ?></tr></thead>
          <tbody><?php foreach ($rows as $row): ?><tr><?php foreach ($row as $cell): ?><td><?= nl2br(h($cell)) ?></td><?php endforeach; ?></tr><?php endforeach; ?></tbody>
        </table>
      <?php endif; ?>
    </div>
  <?php endif; ?>
</main>
</body>
</html>
