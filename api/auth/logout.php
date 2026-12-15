<?php
// Logout: nur per POST mit CSRF-Token (siehe /auth.js)
declare(strict_types=1);
require __DIR__ . '/../lib/bootstrap.php';

ludari_session_start();
ludari_require_post_with_csrf();
ludari_logout();
ludari_json(['success' => true]);
