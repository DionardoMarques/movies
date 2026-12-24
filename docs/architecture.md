# Architecture

## Application boundaries

The PHP service answers one question about a local dataset. The client brief separately specifies Outsera's hosted API for the dashboard and paginated movie list. Those sources can contain different releases of the data. Replacing the local CSV only changes the PHP result.

The UI uses React, TypeScript and Vite. Two interactive views share a navigation menu and fetch JSON in the browser. Server rendering would introduce another runtime without helping either view. The hosted API returns an array for winners by year, including years with multiple winners.

## Request lifecycle

1. Laravel registers a single PDO connection per application instance. SQLite stores the database in memory, so the importer and repository must share that connection.
2. MovieServiceProvider runs MovieImporter at boot. The importer reads quoted CSV fields, stores every film, and splits producer credits on commas and the word “and”. The composite key prevents a repeated credit on one film from counting twice.
3. A GET request reaches ProducerIntervalController. The route follows the path used in the frontend specification. Laravel handles unsupported methods and unknown routes with JSON errors.
4. ProducerRepository joins credits to winning movies. SQL LAG reads the preceding winning year for the same producer in chronological order. The first win has no predecessor, so the query skips it.
5. Laravel collections retain every row at the minimum or maximum. Sorting by interval, producer and year makes ties deterministic. A single interval belongs to both lists.

## Why consecutive wins matter

For wins in 2000, 2002 and 2010 the eligible gaps are 2 and 8 years. Comparing the first win directly with the last would incorrectly yield 10. Filtering nominations before applying LAG prevents a nomination in 2001 from changing either gap.

Two different winning films credited to one producer in the same year count as two awards, giving a zero-year interval. This is an assumption where the brief does not specify the tie rule. The integration suite makes that interpretation explicit.

## Trade-offs

The PHP development server boots Laravel for every request. With in-memory SQLite this rebuilds the database each time and picks up file changes immediately. The approach fits the small CSV and needs no external services. A long-running worker would import once per worker and require a restart to pick up changes.

A single concrete repository keeps SQL out of the controller. A second persistence implementation would justify introducing a repository interface. The integration tests exercise the real SQLite query and CSV reader together without mocks.

## Client behavior

Hash links support browser navigation and direct links to each view without server rewrite rules. Each dashboard panel manages its own request, so a failed studio query leaves the other panels usable. Query cancels pending fetches on navigation and filter changes. A failed request or a 15-second timeout offers a retry, while an empty response keeps the table headers visible.

The list maps page 1 to API page 0. Changing either filter resets the page so a narrower query cannot strand the user beyond the last page. The winner select distinguishes an omitted filter from the literal value false. A partial year waits for the fourth digit before requesting data.

Vitest and React Testing Library exercise both views with controlled fetch responses, including failures, ties, and an out-of-order studio ranking. The live service is only needed for manual browser checks.
