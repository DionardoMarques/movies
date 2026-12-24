# Movies

Explore Golden Raspberry Award nominees and winners in the Worst Picture category.

The Laravel API calculates the shortest and longest gaps between consecutive wins for each producer and returns all producers tied at either extreme. The React dashboard and movie list use the hosted Outsera API independently of the local Laravel service.

## Run the frontend

Use Node.js 24 and npm. From the repository root, run the following commands.

```sh
cd frontend
npm ci
npm test
npm run build
npm run dev
```

Open the local URL printed by Vite, usually [localhost:5173](http://localhost:5173). The browser needs internet access to load [Outsera movie data](https://challenge.outsera.tech/api/movies?page=0&size=15). Tests use mocked responses and work offline once dependencies are installed.

- **Dashboard** shows years with multiple winners, the top three studios, and both producer interval extremes. Search for 1990 to see a year with two winners.
- **Movie list** shows 15 films per page. Filter by year and winner together, or clear both to return to the full list.

## Run the API

Use PHP 8.4.1 or newer in the 8.x series with PDO SQLite, mbstring, OpenSSL and Composer 2. The project was tested with PHP 8.6.1 and Laravel 13.48. No database server, migrations, application key or environment file is required.

```sh
cd backend
composer install
composer check-platform-reqs
composer test
composer start
```

Open [the producer interval endpoint](http://127.0.0.1:8000/api/movies/maxMinWinIntervalForProducers) or run this in another terminal.

```sh
curl http://127.0.0.1:8000/api/movies/maxMinWinIntervalForProducers
```

The included [dataset](backend/data/Movielist.csv) produces this response.

```json
{
  "min": [
    {"producer": "Joel Silver", "interval": 1, "previousWin": 1990, "followingWin": 1991}
  ],
  "max": [
    {"producer": "Matthew Vaughn", "interval": 13, "previousWin": 2002, "followingWin": 2015}
  ]
}
```

## Try another dataset

Set `MOVIES_CSV` to an absolute file path before starting the server. Use UTF-8 and the following semicolon-delimited format. The winner marker is `yes`. Leave it blank for nominees.

```csv
year;title;studios;producers;winner
2000;First;Studio A;Ana and Bo;yes
2001;Second;Studio A;Ana;
2004;Third;Studio B;Ana, Bo and Cara;yes
```

Both producers have a four-year interval in this example, so both appear in each array. With fewer than two wins per producer the result is `{"min":[],"max":[]}`.

## Verification

Run `composer test` from `backend/`. The integration suite boots Laravel and sends requests through the HTTP kernel using the original file and temporary datasets. It overrides `MOVIES_CSV` for the test process and leaves your file untouched.

See [Architecture](docs/architecture.md) for the import lifecycle, interval query, and client integration plan.
