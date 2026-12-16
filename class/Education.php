<?php
class Education {
  private $conn;
  private $table = "education";

  public function __construct($db) {
    $this->conn = $db;
  }

  public function getAllEducation() {
    $query = "SELECT * FROM {$this->table} ORDER BY start_date DESC";
    $stmt = $this->conn->prepare($query);
    $stmt->execute();
    return $stmt->fetchAll(PDO::FETCH_ASSOC);
  }

  public function getEducationById($id) {
    $query = "SELECT * FROM {$this->table} WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    $stmt->execute();
    return $stmt->fetch(PDO::FETCH_ASSOC);
  }

  public function addEducation($institution, $degree, $field, $start_date = null, $end_date = null, $description = null) {
    $query = "INSERT INTO {$this->table} (institution, degree, field_of_study, start_date, end_date, description)
              VALUES (:institution, :degree, :field, :start_date, :end_date, :description)";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':institution', $institution);
    $stmt->bindParam(':degree', $degree);
    $stmt->bindParam(':field', $field);
    $stmt->bindParam(':start_date', $start_date);
    $stmt->bindParam(':end_date', $end_date);
    $stmt->bindParam(':description', $description);
    return $stmt->execute();
  }

  public function updateEducation($id, $institution, $degree, $field, $start_date = null, $end_date = null, $description = null) {
    $query = "UPDATE {$this->table}
              SET institution = :institution, degree = :degree, field_of_study = :field,
                  start_date = :start_date, end_date = :end_date, description = :description
              WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    $stmt->bindParam(':institution', $institution);
    $stmt->bindParam(':degree', $degree);
    $stmt->bindParam(':field', $field);
    $stmt->bindParam(':start_date', $start_date);
    $stmt->bindParam(':end_date', $end_date);
    $stmt->bindParam(':description', $description);
    return $stmt->execute();
  }

  public function deleteEducation($id) {
    $query = "DELETE FROM {$this->table} WHERE id = :id";
    $stmt = $this->conn->prepare($query);
    $stmt->bindParam(':id', $id);
    return $stmt->execute();
  }
}
?>