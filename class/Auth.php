<?php
class Auth {
    const DEFAULT_USERNAME = 'admin';
    const DEFAULT_PASSWORD = 'admin123'; // must be changed right after the first login
    const MIN_PASSWORD_LENGTH = 8;
    const MAX_ATTEMPTS = 10;
    const ATTEMPT_WINDOW_MINUTES = 15;

    private $conn;

    public function __construct($db) {
        $this->conn = $db;
    }

    public static function startSession() {
        if (session_status() === PHP_SESSION_ACTIVE) return;

        $https = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || ($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https';

        ini_set('session.use_strict_mode', '1');
        session_name('portfolio_admin');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $https,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }

    /** Creates the login tables and the first admin account when they don't exist yet. */
    private function install() {
        $this->conn->exec("CREATE TABLE IF NOT EXISTS admin_users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(50) NOT NULL UNIQUE,
            password_hash VARCHAR(255) NOT NULL,
            must_change_password TINYINT(1) NOT NULL DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");
        $this->conn->exec("CREATE TABLE IF NOT EXISTS login_attempts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            ip VARCHAR(45) NOT NULL,
            attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            INDEX idx_ip_time (ip, attempted_at)
        )");

        if ((int) $this->conn->query("SELECT COUNT(*) FROM admin_users")->fetchColumn() === 0) {
            $stmt = $this->conn->prepare(
                "INSERT INTO admin_users (username, password_hash, must_change_password) VALUES (?, ?, 1)"
            );
            $stmt->execute([self::DEFAULT_USERNAME, password_hash(self::DEFAULT_PASSWORD, PASSWORD_DEFAULT)]);
        }
    }

    /** Returns the user row on success, false on wrong credentials. */
    public function login($username, $password) {
        $stmt = $this->conn->prepare("SELECT * FROM admin_users WHERE username = ?");
        $stmt->execute([$username]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($password, $user['password_hash'])) {
            $stmt = $this->conn->prepare("INSERT INTO login_attempts (ip) VALUES (?)");
            $stmt->execute([$_SERVER['REMOTE_ADDR']]);
            return false;
        }

        $stmt = $this->conn->prepare("DELETE FROM login_attempts WHERE ip = ?");
        $stmt->execute([$_SERVER['REMOTE_ADDR']]);

        $this->remember($user);
        return $user;
    }

    /** True when this visitor has failed too many times recently. Call before login(). */
    public function isBlocked() {
        $this->install();
        $minutes = self::ATTEMPT_WINDOW_MINUTES;
        $this->conn->exec("DELETE FROM login_attempts WHERE attempted_at < NOW() - INTERVAL $minutes MINUTE");

        $stmt = $this->conn->prepare("SELECT COUNT(*) FROM login_attempts WHERE ip = ?");
        $stmt->execute([$_SERVER['REMOTE_ADDR']]);
        return (int) $stmt->fetchColumn() >= self::MAX_ATTEMPTS;
    }

    private function remember($user) {
        session_regenerate_id(true);
        $_SESSION['admin_id'] = (int) $user['id'];
        // Changing the password signs out every other session.
        $_SESSION['admin_check'] = hash('sha256', $user['password_hash']);
    }

    /** Returns the logged-in user row, or null. */
    public function user() {
        self::startSession();
        if (empty($_SESSION['admin_id'])) return null;

        $stmt = $this->conn->prepare("SELECT * FROM admin_users WHERE id = ?");
        $stmt->execute([$_SESSION['admin_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !hash_equals(hash('sha256', $user['password_hash']), $_SESSION['admin_check'] ?? '')) {
            return null;
        }
        return $user;
    }

    /** Returns an error message, or null on success. */
    public function changeCredentials($user, $currentPassword, $username, $newPassword) {
        if (!password_verify($currentPassword, $user['password_hash'])) {
            return 'Current password is incorrect';
        }
        if (!preg_match('/^[A-Za-z0-9._@-]{3,50}$/', $username)) {
            return 'Username must be 3-50 letters, numbers or . _ @ -';
        }
        if (strlen($newPassword) < self::MIN_PASSWORD_LENGTH) {
            return 'New password must be at least ' . self::MIN_PASSWORD_LENGTH . ' characters';
        }
        if (strlen($newPassword) > 72) { // bcrypt ignores anything longer
            return 'New password must be at most 72 characters';
        }
        if ($newPassword === $currentPassword || $newPassword === self::DEFAULT_PASSWORD) {
            return 'Please choose a different password';
        }

        $hash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $this->conn->prepare(
            "UPDATE admin_users SET username = ?, password_hash = ?, must_change_password = 0 WHERE id = ?"
        );
        $stmt->execute([$username, $hash, $user['id']]);
        $this->remember(['id' => $user['id'], 'password_hash' => $hash]);
        return null;
    }

    public static function logout() {
        self::startSession();
        $_SESSION = [];
        session_destroy();
    }
}
