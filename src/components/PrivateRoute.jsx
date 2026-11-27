import { Navigate, Outlet, useLocation } from "react-router-dom";
import Parse from "../services/parse";

export default function PrivateRoute() {
  const location = useLocation();
  const currentUser = Parse.User.current();

  return currentUser ? (
    <Outlet />
  ) : (
    <Navigate to="/login" replace state={{ from: location }} />
  );
}
