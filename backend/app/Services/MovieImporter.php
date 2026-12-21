<?php

namespace App\Services;

use PDO;
use UnexpectedValueException;

class MovieImporter
{
    public function __construct(private readonly PDO $db) {}

    public function import(string $path): void
    {
        $file = new \SplFileObject($path);
        $file->setCsvControl(';', '"', '');
        $header = $file->fgetcsv();
        $header[0] = ltrim($header[0] ?? '', "\xEF\xBB\xBF");

        if ($header !== ['year', 'title', 'studios', 'producers', 'winner']) {
            throw new UnexpectedValueException('Invalid movie CSV header.');
        }

        $this->db->exec('CREATE TABLE movies (
            id INTEGER PRIMARY KEY, year INTEGER, title TEXT, studios TEXT, winner INTEGER
        )');
        $this->db->exec('CREATE TABLE credits (
            movie_id INTEGER, producer TEXT, PRIMARY KEY (movie_id, producer)
        )');

        $movie = $this->db->prepare('INSERT INTO movies (year, title, studios, winner) VALUES (?, ?, ?, ?)');
        $credit = $this->db->prepare('INSERT OR IGNORE INTO credits VALUES (?, ?)');

        while (!$file->eof()) {
            $row = $file->fgetcsv();
            if ($row === false || $row === [null]) {
                continue;
            }

            if (count($row) !== 5 || !ctype_digit(trim($row[0]))) {
                throw new UnexpectedValueException('Invalid movie record at line '.($file->key() + 1));
            }

            [$year, $title, $studios, $producers, $winner] = array_map('trim', $row);
            $movie->execute([$year, $title, $studios, (int) (strtolower($winner) === 'yes')]);
            $id = $this->db->lastInsertId();

            foreach (preg_split('/\s*,\s*(?:and\s+)?|\s+and\s+/i', $producers, -1, PREG_SPLIT_NO_EMPTY) as $name) {
                $credit->execute([$id, $name]);
            }
        }
    }
}

