import "./App.css";
import MyNavbar from "./components/MyNavbar";
import PrivateRoute from "./components/PrivateRoute";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Reports from "./pages/Reports";
import Departments from "./pages/Departments";
import Employees from "./pages/Employees";

function AppLayout() {
  const location = useLocation();
  const isLogin = location.pathname === "/login";

  return (
    <div className="App">
      {!isLogin && (
        <>
          <MyNavbar />
          <header className="App-header">
            <h2 className="text-success">Відділ кадрів</h2>
            <h5 className="text-muted">Система управління персоналом</h5>
          </header>
        </>
      )}
      <main className="App-main container">
        {!isLogin && <hr className="mt-0" />}
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<PrivateRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/departments" element={<Departments />} />
            <Route path="/employees" element={<Employees />} />
          </Route>
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </main>
      {!isLogin && (
        <footer className="App-footer container">
          <hr />
          <h6>© 2026 Відділ кадрів. Всі права захищені.</h6>
        </footer>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppLayout />
    </Router>
  );
}
