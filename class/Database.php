<?php
class Database {
    /** Order of priority: environment variables, config/config.php, XAMPP defaults. */
    private static function settings() {
        $settings = require __DIR__ . '/../config/config.example.php';

        $file = __DIR__ . '/../config/config.php';
        if (is_file($file)) {
            $settings = array_merge($settings, require $file);
        }
        foreach (array_keys($settings) as $key) {
            $value = getenv(strtoupper($key)); // e.g. DB_HOST
            if ($value !== false) {
                $settings[$key] = $value;
            }
        }
        return $settings;
    }

    public function getConnection() {
        $s = self::settings();
        $dsn = "mysql:host={$s['db_host']};port={$s['db_port']};dbname={$s['db_name']};charset=utf8mb4";

        return new PDO($dsn, $s['db_user'], $s['db_pass'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
}
