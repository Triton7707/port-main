<?php
class Profile {
    private $conn;
    private $table = "profile";

    public function __construct($db) {
        $this->conn = $db;
    }

    // 🟢 Get all profiles (in case of multiple users)
    public function getAllProfiles() {
        $query = "SELECT * FROM " . $this->table . " ORDER BY id DESC";
        $stmt = $this->conn->prepare($query);
        $stmt->execute();
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    // 🟢 Get single profile (you can use id=1 if single user)
    public function getProfileById($id) {
        $query = "SELECT * FROM " . $this->table . " WHERE id = :id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    // 🟢 Add new profile
    public function addProfile($data) {
        $query = "INSERT INTO " . $this->table . " (full_name, title, bio, email, phone, profile_image)
                  VALUES (:full_name, :title, :bio, :email, :phone, :profile_image)";
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":full_name", $data['full_name']);
        $stmt->bindParam(":title", $data['title']);
        $stmt->bindParam(":bio", $data['bio']);
        $stmt->bindParam(":email", $data['email']);
        $stmt->bindParam(":phone", $data['phone']);
        $stmt->bindParam(":profile_image", $data['profile_image']);

        return $stmt->execute();
    }

    // 🟢 Update the profile, or create it when that id doesn't exist yet
    public function saveProfile($id, $data) {
        $query = "INSERT INTO " . $this->table . " (id, full_name, title, bio, email, phone, profile_image)
                  VALUES (:id, :full_name, :title, :bio, :email, :phone, :profile_image)
                  ON DUPLICATE KEY UPDATE full_name=VALUES(full_name), title=VALUES(title), bio=VALUES(bio),
                  email=VALUES(email), phone=VALUES(phone), profile_image=VALUES(profile_image)";
        $stmt = $this->conn->prepare($query);

        $stmt->bindParam(":id", $id);
        $stmt->bindParam(":full_name", $data['full_name']);
        $stmt->bindParam(":title", $data['title']);
        $stmt->bindParam(":bio", $data['bio']);
        $stmt->bindParam(":email", $data['email']);
        $stmt->bindParam(":phone", $data['phone']);
        $stmt->bindParam(":profile_image", $data['profile_image']);

        return $stmt->execute();
    }

    // 🟢 Delete profile
    public function deleteProfile($id) {
        $query = "DELETE FROM " . $this->table . " WHERE id=:id";
        $stmt = $this->conn->prepare($query);
        $stmt->bindParam(":id", $id);
        return $stmt->execute();
    }
}
?>
