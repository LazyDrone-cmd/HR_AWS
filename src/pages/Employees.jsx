import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert, Button, Col, Form, Modal, Row, Spinner,
} from "react-bootstrap";
import EmpCard from "../components/EmpCard";
import Parse from "../services/parse";

const Employee = Parse.Object.extend("Employee");
const STATUSES = ["Працює", "Відпустка", "Звільнений"];
const EMPTY_FORM = {
  FirstName: "", LastName: "", Position: "", Email: "", Phone: "",
  HireDate: "", Department: "", Salary: "", Status: "Працює",
};

function dateInputValue(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [sortBy, setSortBy] = useState("lastName");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const employeeQuery = new Parse.Query(Employee);
      employeeQuery.include("Department");
      employeeQuery.limit(1000);
      employeeQuery.ascending("LastName");
      const departmentQuery = new Parse.Query("Department");
      departmentQuery.ascending("Name");
      const [employeeItems, departmentItems] = await Promise.all([
        employeeQuery.find(),
        departmentQuery.find(),
      ]);
      setEmployees(employeeItems);
      setDepartments(departmentItems);
    } catch (err) {
      setError(`Не вдалося завантажити дані: ${err.message}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  function openCreate() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setShowModal(true);
  }

  function openEdit(employee) {
    setEditing(employee);
    const department = employee.get("Department");
    setForm({
      FirstName: employee.get("FirstName") || "",
      LastName: employee.get("LastName") || "",
      Position: employee.get("Position") || "",
      Email: employee.get("Email") || "",
      Phone: employee.get("Phone") || "",
      HireDate: dateInputValue(employee.get("HireDate")),
      Department: department?.id || "",
      Salary: employee.get("Salary") ?? "",
      Status: employee.get("Status") || "Працює",
    });
    setError("");
    setShowModal(true);
  }

  async function handleSave(event) {
    event.preventDefault();
    setError("");
    const requiredFields = ["FirstName", "LastName", "Position", "Email", "Phone", "HireDate", "Department", "Salary", "Status"];
    const missing = requiredFields.some((field) => String(form[field]).trim() === "");
    if (missing) {
      setError("Заповніть усі обов'язкові поля.");
      return;
    }
    const salary = Number(form.Salary);
    if (!Number.isFinite(salary) || salary < 0) {
      setError("Зарплата має бути коректним невід'ємним числом.");
      return;
    }
    setSaving(true);
    try {
      const employee = editing || new Employee();
      ["FirstName", "LastName", "Position", "Email", "Phone", "Status"].forEach((field) => {
        employee.set(field, form[field].trim());
      });
      employee.set("HireDate", new Date(`${form.HireDate}T00:00:00`));
      employee.set("Salary", salary);
      const department = departments.find((item) => item.id === form.Department);
      if (!department) throw new Error("Оберіть існуючий відділ.");
      employee.set("Department", department);
      await employee.save();
      setShowModal(false);
      await loadData();
    } catch (err) {
      setError(`Не вдалося зберегти співробітника: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(employee) {
    const fullName = `${employee.get("FirstName")} ${employee.get("LastName")}`;
    if (!window.confirm(`Видалити співробітника «${fullName}»?`)) return;
    try {
      await employee.destroy();
      setEmployees((current) => current.filter((item) => item.id !== employee.id));
    } catch (err) {
      setError(`Не вдалося видалити співробітника: ${err.message}`);
    }
  }

  const visibleEmployees = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase("uk");
    const result = employees.filter((employee) => {
      const lastName = (employee.get("LastName") || "").toLocaleLowerCase("uk");
      const matchesName = !normalizedSearch || lastName.includes(normalizedSearch);
      const department = employee.get("Department");
      const matchesDepartment = !departmentFilter || department?.id === departmentFilter;
      const matchesStatus = !statusFilter || employee.get("Status") === statusFilter;
      return matchesName && matchesDepartment && matchesStatus;
    });
    result.sort((a, b) => {
      if (sortBy === "hireDate") {
        return new Date(b.get("HireDate") || 0) - new Date(a.get("HireDate") || 0);
      }
      if (sortBy === "salary") {
        return Number(b.get("Salary") || 0) - Number(a.get("Salary") || 0);
      }
      return (a.get("LastName") || "").localeCompare(b.get("LastName") || "", "uk");
    });
    return result;
  }, [employees, search, departmentFilter, statusFilter, sortBy]);

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="mb-1">Співробітники</h2>
          <p className="text-muted mb-0">Кадровий облік та управління персоналом</p>
        </div>
        <Button onClick={openCreate}>+ Додати співробітника</Button>
      </div>

      {error && <Alert variant="danger" dismissible onClose={() => setError("")}>{error}</Alert>}

      <div className="filter-panel bg-light rounded p-3 mb-4">
        <Row className="g-3">
          <Col xs={12} md={6} lg={3}>
            <Form.Label>Пошук за прізвищем</Form.Label>
            <Form.Control placeholder="Введіть прізвище..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </Col>
          <Col xs={12} md={6} lg={3}>
            <Form.Label>Відділ</Form.Label>
            <Form.Select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)}>
              <option value="">Усі відділи</option>
              {departments.map((department) => <option key={department.id} value={department.id}>{department.get("Name")}</option>)}
            </Form.Select>
          </Col>
          <Col xs={12} md={6} lg={3}>
            <Form.Label>Статус</Form.Label>
            <Form.Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">Усі статуси</option>
              {STATUSES.map((status) => <option key={status}>{status}</option>)}
            </Form.Select>
          </Col>
          <Col xs={12} md={6} lg={3}>
            <Form.Label>Сортування</Form.Label>
            <Form.Select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="lastName">За прізвищем</option>
              <option value="hireDate">За датою прийому (новіші)</option>
              <option value="salary">За зарплатою (більша)</option>
            </Form.Select>
          </Col>
        </Row>
        <div className="d-flex justify-content-between align-items-center mt-3">
          <small className="text-muted">Знайдено: {visibleEmployees.length}</small>
          <Button size="sm" variant="outline-secondary" onClick={() => {
            setSearch(""); setDepartmentFilter(""); setStatusFilter(""); setSortBy("lastName");
          }}>Скинути фільтри</Button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /><div className="mt-2">Завантаження співробітників...</div></div>
      ) : visibleEmployees.length === 0 ? (
        <Alert variant="secondary">За заданими умовами співробітників не знайдено.</Alert>
      ) : (
        <Row className="g-3">
          {visibleEmployees.map((employee) => (
            <Col key={employee.id} xs={12} md={6} lg={4}>
              <EmpCard employee={employee} onEdit={openEdit} onDelete={handleDelete} />
            </Col>
          ))}
        </Row>
      )}

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title>{editing ? "Редагувати співробітника" : "Новий співробітник"}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {error && <Alert variant="danger">{error}</Alert>}
            <Row className="g-3">
              {[
                ["FirstName", "Ім'я", "text"],
                ["LastName", "Прізвище", "text"],
                ["Position", "Посада", "text"],
                ["Email", "Email", "email"],
                ["Phone", "Телефон", "tel"],
                ["HireDate", "Дата прийому", "date"],
                ["Salary", "Зарплата (грн)", "number"],
              ].map(([name, label, type]) => (
                <Col xs={12} md={6} key={name}>
                  <Form.Group>
                    <Form.Label>{label} *</Form.Label>
                    <Form.Control
                      name={name}
                      type={type}
                      value={form[name]}
                      onChange={updateField}
                      required
                      min={type === "number" ? "0" : undefined}
                      step={type === "number" ? "0.01" : undefined}
                    />
                  </Form.Group>
                </Col>
              ))}
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label>Відділ *</Form.Label>
                  <Form.Select name="Department" value={form.Department} onChange={updateField} required>
                    <option value="">Оберіть відділ</option>
                    {departments.map((department) => <option key={department.id} value={department.id}>{department.get("Name")}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col xs={12} md={6}>
                <Form.Group>
                  <Form.Label>Статус *</Form.Label>
                  <Form.Select name="Status" value={form.Status} onChange={updateField} required>
                    {STATUSES.map((status) => <option key={status}>{status}</option>)}
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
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
