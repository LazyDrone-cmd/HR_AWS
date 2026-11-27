import { useCallback, useEffect, useState } from "react";
import {
  Alert, Badge, Button, Card, Col, Form, Modal, Row, Spinner,
} from "react-bootstrap";
import Parse from "../services/parse";

const Department = Parse.Object.extend("Department");

export default function Departments() {
  const [departments, setDepartments] = useState([]);
  const [employeeCounts, setEmployeeCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  const loadDepartments = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const query = new Parse.Query(Department);
      query.ascending("Name");
      const items = await query.find();
      const counts = await Promise.all(items.map(async (department) => {
        const employeeQuery = new Parse.Query("Employee");
        employeeQuery.equalTo("Department", department);
        return [department.id, await employeeQuery.count()];
      }));
      setDepartments(items);
      setEmployeeCounts(Object.fromEntries(counts));
    } catch (err) {
      setError(`Не вдалося завантажити відділи: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDepartments(); }, [loadDepartments]);

  function openCreate() {
    setEditing(null);
    setName("");
    setDescription("");
    setError("");
    setShowModal(true);
  }

  function openEdit(department) {
    setEditing(department);
    setName(department.get("Name") || "");
    setDescription(department.get("Description") || "");
    setError("");
    setShowModal(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!name.trim()) {
      setError("Введіть назву відділу.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const department = editing || new Department();
      department.set("Name", name.trim());
      department.set("Description", description.trim());
      await department.save();
      setShowModal(false);
      setNotice(editing ? "Відділ оновлено." : "Відділ додано.");
      await loadDepartments();
    } catch (err) {
      setError(`Не вдалося зберегти відділ: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(department) {
    setError("");
    setNotice("");
    try {
      const employeeQuery = new Parse.Query("Employee");
      employeeQuery.equalTo("Department", department);
      const count = await employeeQuery.count();
      if (count > 0) {
        setNotice(`Неможливо видалити «${department.get("Name")}»: у відділі ${count} співробітн. Спочатку переведіть їх до іншого відділу або видаліть.`);
        return;
      }
      if (!window.confirm(`Видалити відділ «${department.get("Name")}»?`)) return;
      await department.destroy();
      setNotice("Відділ видалено.");
      await loadDepartments();
    } catch (err) {
      setError(`Не вдалося видалити відділ: ${err.message}`);
    }
  }

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="mb-1">Відділи</h2>
          <p className="text-muted mb-0">Структура та чисельність підрозділів</p>
        </div>
        <Button onClick={openCreate}>+ Додати відділ</Button>
      </div>

      {notice && <Alert variant="info" dismissible onClose={() => setNotice("")}>{notice}</Alert>}
      {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" role="status" /><div className="mt-2">Завантаження відділів...</div></div>
      ) : departments.length === 0 ? (
        <Alert variant="secondary">Відділів поки немає. Додайте перший відділ.</Alert>
      ) : (
        <Row className="g-3">
          {departments.map((department) => (
            <Col key={department.id} xs={12} md={6} lg={4}>
              <Card className="h-100 shadow-sm">
                <Card.Body className="d-flex flex-column">
                  <Card.Title>{department.get("Name")}</Card.Title>
                  <Card.Text className="text-muted flex-grow-1">
                    {department.get("Description") || "Опис не вказано."}
                  </Card.Text>
                  <div className="mb-3">
                    Співробітники: <Badge bg="primary">{employeeCounts[department.id] ?? 0}</Badge>
                  </div>
                  <div className="d-flex gap-2">
                    <Button size="sm" variant="outline-primary" onClick={() => openEdit(department)}>Редагувати</Button>
                    <Button size="sm" variant="outline-danger" onClick={() => handleDelete(department)}>Видалити</Button>
                  </div>
                </Card.Body>
              </Card>
            </Col>
          ))}
        </Row>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Редагувати відділ" : "Новий відділ"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Form.Group className="mb-3">
              <Form.Label>Назва *</Form.Label>
              <Form.Control value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} />
            </Form.Group>
            <Form.Group>
              <Form.Label>Опис</Form.Label>
              <Form.Control as="textarea" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Скасувати</Button>
            <Button type="submit" disabled={saving}>{saving ? "Збереження..." : "Зберегти"}</Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </>
  );
}
