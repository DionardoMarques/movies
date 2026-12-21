<?php

namespace App\Repositories;

use PDO;

class ProducerRepository
{
    public function __construct(private readonly PDO $db) {}

    public function winIntervals(): array
    {
        $rows = $this->db->query(<<<'SQL'
            WITH wins AS (
                SELECT producer, year AS followingWin,
                       LAG(year) OVER (PARTITION BY producer ORDER BY year, id) AS previousWin
                FROM movies JOIN credits ON movies.id = credits.movie_id
                WHERE winner = 1
            )
            SELECT producer, followingWin - previousWin AS interval, previousWin, followingWin
            FROM wins
            WHERE previousWin IS NOT NULL
            ORDER BY interval, producer, previousWin
            SQL)->fetchAll(PDO::FETCH_ASSOC);

        $intervals = collect($rows);

        return [
            'min' => $intervals->where('interval', $intervals->min('interval'))->values()->all(),
            'max' => $intervals->where('interval', $intervals->max('interval'))->values()->all(),
        ];
    }
}
