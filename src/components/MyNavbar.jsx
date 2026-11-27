import { useEffect, useState } from "react";
import { Navbar, Container, Nav, Button, Badge } from "react-bootstrap";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Parse from "../services/parse";

export default function MyNavbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState(() => Parse.User.current());

  useEffect(() => {
    setCurrentUser(Parse.User.current());
  }, [location.pathname]);

  async function handleLogout() {
    try {
      await Parse.User.logOut();
      setCurrentUser(null);
      navigate("/login", { replace: true });
    } catch (error) {
      window.alert(`Не вдалося вийти із системи: ${error.message}`);
    }
  }

  return (
    <Navbar bg="dark" expand="lg" className="navbar-dark shadow-sm">
      <Container>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          Відділ кадрів
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="hr-navbar" />
        <Navbar.Collapse id="hr-navbar">
          <Nav className="me-auto">
            {[
              ["/", "Головна"],
              ["/departments", "Відділи"],
              ["/employees", "Співробітники"],
              ["/reports", "Звіти"],
            ].map(([path, label]) => (
              <Nav.Link
                key={path}
                as={Link}
                to={path}
                active={location.pathname === path}
              >
                {label}
              </Nav.Link>
            ))}
          </Nav>
          {currentUser && (
            <div className="d-flex align-items-center gap-3 text-light">
              <span>{currentUser.get("username") || currentUser.get("email")}</span>
              <Badge bg="secondary">HR</Badge>
              <Button variant="outline-light" size="sm" onClick={handleLogout}>
                Вийти
              </Button>
            </div>
          )}
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}
