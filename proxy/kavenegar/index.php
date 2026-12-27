<?php
/** Rafiei Kavenegar-only Iran relay. PHP 7.4+ with cURL and HTTPS required. */
ini_set('display_errors', '0');
error_reporting(0);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('X-Rafiei-Proxy: kavenegar-1');
function fail_request($status, $code) {
    http_response_code($status);
    echo json_encode(array('proxy_error' => $code));
    exit;
}
// Configure outside the public web root, or as a server environment variable.
$secret = getenv('KAVENEGAR_PROXY_SECRET');
if (!$secret) {
    $file = dirname(__DIR__, 2) . '/rafiei-kavenegar-secret.php';
    if (is_file($file)) $secret = require $file;
}
if (!is_string($secret) || strlen($secret) < 32) fail_request(503, 'proxy_not_configured');
$provided = isset($_SERVER['HTTP_X_PROXY_SECRET']) ? $_SERVER['HTTP_X_PROXY_SECRET'] : '';
if (!hash_equals($secret, $provided)) fail_request(401, 'unauthorized');
$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : '';
if ($method === 'GET' && isset($_GET['ping'])) {
    echo json_encode(array('ok' => true, 'curl' => function_exists('curl_init'), 'version' => 1));
    exit;
}
if ($method !== 'POST') fail_request(405, 'method_not_allowed');
if (!function_exists('curl_init')) fail_request(503, 'curl_required');
$raw = file_get_contents('php://input', false, null, 0, 8193);
if (strlen($raw) > 8192) fail_request(413, 'body_too_large');
$input = json_decode($raw, true);
if (!is_array($input)) fail_request(400, 'invalid_json');
$route = isset($input['route']) ? $input['route'] : '';
if (!in_array($route, array('verify/lookup', 'sms/send'), true)) fail_request(400, 'route_not_allowed');
$key = isset($input['api_key']) ? $input['api_key'] : '';
if (!is_string($key) || !preg_match('/^[A-Za-z0-9_-]{10,256}$/D', $key)) fail_request(400, 'invalid_key');
$params = isset($input['params']) ? $input['params'] : null;
if (!is_array($params)) fail_request(400, 'invalid_params');
$allowed = $route === 'verify/lookup' ? array('receptor', 'template', 'token', 'token2', 'token3', 'token10', 'token20', 'type') : array('receptor', 'message', 'sender');
foreach ($params as $name => $value) {
    if (!in_array($name, $allowed, true) || !is_string($value) || strlen($value) > 4096) fail_request(400, 'invalid_params');
}
if (empty($params['receptor']) || !preg_match('/^\+?[0-9]{10,15}$/D', $params['receptor'])) fail_request(400, 'invalid_receptor');
if ($route === 'verify/lookup' && (empty($params['template']) || empty($params['token']))) fail_request(400, 'missing_template_or_token');
if ($route === 'sms/send' && empty($params['message'])) fail_request(400, 'missing_message');
$ch = curl_init('https://api.kavenegar.com/v1/' . $key . '/' . $route . '.json');
curl_setopt_array($ch, array(
    CURLOPT_POST => true, CURLOPT_POSTFIELDS => http_build_query($params),
    CURLOPT_HTTPHEADER => array('Content-Type: application/x-www-form-urlencoded', 'Accept: application/json'),
    CURLOPT_RETURNTRANSFER => true, CURLOPT_CONNECTTIMEOUT => 4, CURLOPT_TIMEOUT => 10,
    CURLOPT_FOLLOWLOCATION => false, CURLOPT_SSL_VERIFYPEER => true, CURLOPT_SSL_VERIFYHOST => 2,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
));
$result = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
$failed = $result === false;
curl_close($ch);
if ($failed || $status < 200) fail_request(504, 'provider_outcome_unknown_no_auto_retry');
$data = json_decode($result, true);
if (!is_array($data) || !isset($data['return']['status'])) fail_request(502, 'provider_invalid_response');
$entries = array();
foreach (isset($data['entries']) && is_array($data['entries']) ? $data['entries'] : array() as $entry) {
    $entries[] = array('messageid' => isset($entry['messageid']) ? $entry['messageid'] : null, 'status' => isset($entry['status']) ? $entry['status'] : null);
}
http_response_code($status);
echo json_encode(array('return' => array('status' => (int) $data['return']['status']), 'entries' => $entries));
