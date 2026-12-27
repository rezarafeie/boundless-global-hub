<?php
// Offline guards only: no actual SMS requests or real credentials.
$script = __DIR__ . '/index.php';
function run_case($vars, $secret) {
    global $script;
    $code = 'putenv(' . var_export('KAVENEGAR_PROXY_SECRET=' . $secret, true) . '); $_SERVER=' . var_export($vars, true) . '; register_shutdown_function(function(){fwrite(STDERR, "STATUS=".http_response_code());}); require ' . var_export($script, true) . ';';
    $pipes = array();
    $process = proc_open(array(PHP_BINARY, '-r', $code), array(0 => array('pipe','r'), 1 => array('pipe','w'), 2 => array('pipe','w')), $pipes);
    fclose($pipes[0]); $body = stream_get_contents($pipes[1]); fclose($pipes[1]); $status = stream_get_contents($pipes[2]); fclose($pipes[2]); proc_close($process);
    return array(json_decode($body, true), $status);
}
$secret = str_repeat('test-only-', 4);
$cases = array(
    array(array('REQUEST_METHOD'=>'GET'), '', 'proxy_not_configured', 'STATUS=503'),
    array(array('REQUEST_METHOD'=>'GET'), $secret, 'unauthorized', 'STATUS=401'),
    array(array('REQUEST_METHOD'=>'DELETE','HTTP_X_PROXY_SECRET'=>$secret), $secret, 'method_not_allowed', 'STATUS=405'),
);
foreach ($cases as $case) {
    $result = run_case($case[0], $case[1]);
    if ($result[0]['proxy_error'] !== $case[2] || $result[1] !== $case[3]) { fwrite(STDERR, 'Guard failed'); exit(1); }
}
echo "3 PHP guard checks passed\n";
