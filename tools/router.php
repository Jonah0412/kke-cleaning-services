<?php
// For local testing with PHP's own server, which ignores .htaccess: keep saved enquiries private.
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
if (preg_match('#^/(backend/data|\.git)(/|$)#i', urldecode($path))) {
    http_response_code(403);
    echo 'Forbidden';
    return true;
}
return false; // serve the file or page normally
