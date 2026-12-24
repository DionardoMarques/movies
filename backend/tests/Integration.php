<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;

require __DIR__.'/../vendor/autoload.php';

const ENDPOINT = '/api/movies/maxMinWinIntervalForProducers';

function requestApi(string $path = ENDPOINT, string $method = 'GET', int $status = 200): array
{
    $app = require __DIR__.'/../bootstrap/app.php';
    $kernel = $app->make(Kernel::class);
    $request = Request::create($path, $method);
    $response = $kernel->handle($request);
    $kernel->terminate($request, $response);

    if ($response->getStatusCode() !== $status || !$response->headers->contains('Content-Type', 'application/json')) {
        throw new RuntimeException("$method $path expected JSON with status $status, got ".$response);
    }

    return json_decode($response->getContent(), true, flags: JSON_THROW_ON_ERROR);
}

function interval(string $producer, int $previousWin, int $followingWin): array
{
    $interval = $followingWin - $previousWin;
    return compact('producer', 'interval', 'previousWin', 'followingWin');
}

function verify(string $case, array $min, array $max): void
{
    $result = requestApi();
    if ($result !== compact('min', 'max')) {
        throw new RuntimeException("$case failed: ".json_encode($result));
    }
    echo "PASS $case\n";
}

$_ENV['MOVIES_CSV'] = __DIR__.'/../data/Movielist.csv';
verify('provided dataset', [interval('Joel Silver', 1990, 1991)], [interval('Matthew Vaughn', 2002, 2015)]);
requestApi(method: 'POST', status: 405);
requestApi('/api/unknown', status: 404);
echo "PASS method and route errors\n";

$file = tempnam(sys_get_temp_dir(), 'movies');
$_ENV['MOVIES_CSV'] = $file;
$header = "year;title;studios;producers;winner\n";

try {
    file_put_contents($file, $header.<<<'CSV'
        2010;Third;Studio;Ana and Bo;yes
        2000;"First; Part I";Studio;Ana, Bo, and Cara;yes
        2001;Nominee;Studio;Ana;
        2002;Second;Studio;Ana, Bo and Dan;yes
        CSV);
    verify('unsorted wins, tied extremes and shared credits',
        [interval('Ana', 2000, 2002), interval('Bo', 2000, 2002)],
        [interval('Ana', 2002, 2010), interval('Bo', 2002, 2010)]
    );

    file_put_contents($file, $header."2012;One;Studio;Sam, Sam;yes\n");
    verify('no consecutive wins', [], []);

    file_put_contents($file, "2012;Two;Studio;Sam;yes\n", FILE_APPEND);
    $sameYear = [interval('Sam', 2012, 2012)];
    verify('two winning films in one year', $sameYear, $sameYear);

    file_put_contents($file, "\xEF\xBB\xBF".$header.<<<'CSV'
        2010;Final;Studio;Alice;yes
        2001;Middle;Studio;Bob, Cara, and Alice;yes
        2000;First;Studio;Alice;yes
        2011;Encore;Studio;Alice;yes
        CSV);
    verify('BOM, Oxford comma and repeated shortest interval for one producer',
        [interval('Alice', 2000, 2001), interval('Alice', 2010, 2011)],
        [interval('Alice', 2001, 2010)]
    );

    file_put_contents($file, $header);
    verify('empty dataset', [], []);
} finally {
    unlink($file);
}
