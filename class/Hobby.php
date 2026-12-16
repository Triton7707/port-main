<?php
class Hobby {
  private $conn;
  private $table = "hobbies";

  public function __construct($db) {
    $this->conn = $db;
  }

  public function getAllHobbies() {
    $query = "SELECT * FROM {$this->table} ORDER BY id DESC";
    $stmt = $this->conn->prepare($query);
    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
  }

  public function getHobbyById($id) {
    $query = "SELECT * FROM {$this->table} WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    $stmt->execute();
    return $stmt->fetch(PDO::FETCH_ASSOC);
  }

  public function addHobby($name, $description = null) {
    $query = "INSERT INTO {$this->table} (hobby_name, description) VALUES (:name, :description)";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':description', $description);
    return $stmt->execute();
  }

  public function updateHobby($id, $name, $description = null) {
    $query = "UPDATE {$this->table} SET hobby_name = :name, description = :description WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':description', $description);
    return $stmt->execute();
  }

  public function deleteHobby($id) {
    $query = "DELETE FROM {$this->table} WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    return $stmt->execute();
  }
}
?>