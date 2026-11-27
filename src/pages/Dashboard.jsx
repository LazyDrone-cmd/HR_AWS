import { useEffect, useState } from "react";
import { Alert, Card, Col, Row, Spinner, Table, Badge } from "react-bootstrap";
import Parse from "../services/parse";

const money = new Intl.NumberFormat("uk-UA", {
  style: "currency",
  currency: "UAH",
  maximumFractionDigits: 0,
});

export default function Dashboard() {
  const [stats, setStats] = useState({ total: 0, working: 0, averageSalary: 0, departments: 0 });
  const [recentEmployees, setRecentEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      setError("");
      try {
        const totalQuery = new Parse.Query("Employee");
        const workingQuery = new Parse.Query("Employee");
        workingQuery.equalTo("Status", "Працює");
        const departmentQuery = new Parse.Query("Department");
        const recentQuery = new Parse.Query("Employee");
        recentQuery.include("Department");
        recentQuery.descending("HireDate");
        recentQuery.limit(5);

        const [total, working, departmentCount, recent] = await Promise.all([
          totalQuery.count(),
          workingQuery.count(),
          departmentQuery.count(),
          recentQuery.find(),
        ]);

        // Parse queries are limited to 1,000 objects per request; paginate so
        // the client-side average includes the complete employee collection.
        const allForSalary = [];
        let offset = 0;
        let batch = [];
        do {
          const salaryQuery = new Parse.Query("Employee");
          salaryQuery.ascending("objectId");
          salaryQuery.limit(1000);
          salaryQuery.skip(offset);
          batch = await salaryQuery.find();
          allForSalary.push(...batch);
          offset += batch.length;
        } while (batch.length === 1000);

        const salaries = allForSalary
          .map((employee) => Number(employee.get("Salary")))
          .filter((salary) => Number.isFinite(salary));
        const averageSalary = salaries.length
          ? salaries.reduce((sum, salary) => sum + salary, 0) / salaries.length
          : 0;

        if (active) {
          setStats({ total, working, averageSalary, departments: departmentCount });
          setRecentEmployees(recent);
        }
      } catch (err) {
        if (active) setError(`Не вдалося завантажити статистику: ${err.message}`);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => { active = false; };
  }, []);

  const cards = [
    { title: "Усього співробітників", value: stats.total, color: "primary" },
    { title: "Статус «Працює»", value: stats.working, color: "success" },
    { title: "Середня зарплата", value: money.format(stats.averageSalary), color: "info" },
    { title: "Кількість відділів", value: stats.departments, color: "warning" },
  ];

  return (
    <>
      <div className="mb-4">
        <h2 className="mb-1">Панель керування</h2>
        <p className="text-muted mb-0">Короткий огляд кадрових показників</p>
      </div>
      {error && <Alert variant="danger">{error}</Alert>}
      {loading ? (
        <div className="text-center py-5"><Spinner animation="border" /><div className="mt-2">Завантаження статистики...</div></div>
      ) : (
        <>
          <Row className="g-3 mb-4">
            {cards.map((card) => (
              <Col xs={12} sm={6} xl={3} key={card.title}>
                <Card className="h-100 shadow-sm border-0">
                  <Card.Body>
                    <Card.Subtitle className="text-muted mb-2">{card.title}</Card.Subtitle>
                    <Card.Title className={`text-${card.color} display-6 fw-bold mb-0`}>{card.value}</Card.Title>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          <Card className="shadow-sm">
            <Card.Header className="bg-white py-3">
              <h5 className="mb-0">Останні 5 прийнятих співробітників</h5>
            </Card.Header>
            <Card.Body className="p-0">
              {recentEmployees.length === 0 ? (
                <p className="text-muted text-center my-4">Даних поки немає.</p>
              ) : (
                <div className="table-responsive">
                  <Table hover className="mb-0 align-middle">
                    <thead>
                      <tr><th>Прізвище</th><th>Посада</th><th>Відділ</th><th>Дата прийому</th></tr>
                    </thead>
                    <tbody>
                      {recentEmployees.map((employee) => (
                        <tr key={employee.id}>
                          <td className="fw-semibold">{employee.get("LastName")}</td>
                          <td>{employee.get("Position")}</td>
                          <td>{employee.get("Department")?.get("Name") || "—"}</td>
                          <td>{employee.get("HireDate") ? new Date(employee.get("HireDate")).toLocaleDateString("uk-UA") : "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              )}
            </Card.Body>
          </Card>
        </>
      )}
    </>
  );
}
