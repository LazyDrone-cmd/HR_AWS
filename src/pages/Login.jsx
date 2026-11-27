import { useState } from "react";
import { Card, Form, Button, Alert } from "react-bootstrap";
import { useNavigate, Navigate } from "react-router-dom";
import Parse from "../services/parse";
export default function Login() {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (Parse.User.current()) {
    return <Navigate to="/" replace />;
  }
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        const user = new Parse.User();
        user.set("username", username);
        user.set("email", email);
        user.set("password", password);
        await user.signUp();
      } else {
        await Parse.User.logIn(username, password);
      }
      navigate("/");
    } catch (error) {
      setError(
        isRegister
          ? "Помилка при реєстрації. Будь ласка, спробуйте ще раз." +
              error.message
          : "Помилка при вході. Невірний логін чи пароль.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <Card className="p-4" style={{ width: "400px" }}>
        <Card.Body>
          <Card.Title className="mb-4 text-center">
            {isRegister ? "Реєстрація" : "Вхід у систему"}
          </Card.Title>
          {error && <Alert variant="danger">{error}</Alert>}
          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Ім'я користувача</Form.Label>
              <Form.Control
                type="text"
                placeholder="Введіть ім'я користувача"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </Form.Group>
            {isRegister && (
              <Form.Group className="mb-3">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  placeholder="Введіть email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </Form.Group>
            )}
            <Form.Group className="mb-3">
              <Form.Label>Пароль</Form.Label>
              <Form.Control
                type="password"
                placeholder="Введіть пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </Form.Group>
            <Button
              variant="primary"
              className="w-100"
              type="submit"
              disabled={loading}
            >
              {loading
                ? "Обробка..."
                : isRegister
                  ? "Зареєструватися"
                  : "Увійти"}
            </Button>
          </Form>
          <div className="text-center mt-3">
            <Button
              variant="link"
              onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}
            >
              {isRegister
                ? "Вже маєте обліковий запис? Увійти"
                : "Ще не зареєстровані? Зареєструватися"}
            </Button>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
