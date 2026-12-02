<?php
// Copy this file to config.php and change the password. config.php is never uploaded to GitHub.
return [
    // Password for the records page (admin.php). Use at least 8 characters.
    'admin_password' => 'change-this-password',

    // Where enquiries are saved. The CSV file opens directly in Microsoft Excel.
    'data_file' => __DIR__ . '/data/enquiries.csv',

    // Optional: an email address to notify for each new enquiry. Leave '' to switch off.
    'notify_email' => '',
];
