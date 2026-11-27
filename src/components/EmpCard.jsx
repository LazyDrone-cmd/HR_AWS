import { Card, Button, Badge } from "react-bootstrap";

const money = new Intl.NumberFormat("uk-UA", {
  style: "currency",
  currency: "UAH",
  maximumFractionDigits: 0,
});

export default function EmpCard({ employee, onEdit, onDelete }) {
  const firstName = employee.get("FirstName") || "";
  const lastName = employee.get("LastName") || "";
  const department = employee.get("Department");
  const status = employee.get("Status");
  const hireDate = employee.get("HireDate");
  const salary = employee.get("Salary");

  return (
    <Card className="h-100 shadow-sm employee-card">
      <Card.Body className="d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2">
          <div>
            <Card.Title className="mb-1">{firstName} {lastName}</Card.Title>
            <Card.Subtitle className="text-muted mb-3">
              {employee.get("Position")}
            </Card.Subtitle>
          </div>
          {status && (
            <Badge bg={status === "Працює" ? "success" : status === "Звільнений" ? "danger" : "warning"}>
              {status}
            </Badge>
          )}
        </div>

        <div className="mb-3">
          {department ? (
            <Badge bg="info">{department.get("Name")}</Badge>
          ) : (
            <Badge bg="secondary">Без відділу</Badge>
          )}
        </div>

        <dl className="row small mb-3">
          <dt className="col-4">Email</dt>
          <dd className="col-8 text-break">{employee.get("Email") || "—"}</dd>
          <dt className="col-4">Телефон</dt>
          <dd className="col-8">{employee.get("Phone") || "—"}</dd>
          <dt className="col-4">Прийнятий</dt>
          <dd className="col-8">
            {hireDate ? new Date(hireDate).toLocaleDateString("uk-UA") : "—"}
          </dd>
          <dt className="col-4">Зарплата</dt>
          <dd className="col-8">
            {salary !== undefined && salary !== null ? money.format(Number(salary)) : "—"}
          </dd>
        </dl>

        <div className="mt-auto d-flex gap-2">
          <Button variant="outline-primary" size="sm" onClick={() => onEdit(employee)}>
            Редагувати
          </Button>
          <Button variant="outline-danger" size="sm" onClick={() => onDelete(employee)}>
            Видалити
          </Button>
        </div>
      </Card.Body>
    </Card>
  );
}
