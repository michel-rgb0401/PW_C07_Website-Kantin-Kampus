<?php
namespace Kantin;
use PDO;
use PDOException;
class Database {
    public static function connect(): PDO {
        $c = require __DIR__ . '/../config/config.php';
        $dsn = "mysql:host={$c['host']};dbname={$c['database']};charset={$c['charset']}";
        return new PDO($dsn, $c['username'], $c['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false
        ]);
    }
}
