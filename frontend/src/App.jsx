import { Navigate, Route, Routes } from "react-router-dom";
import { useSelector } from "react-redux";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MenuPage from "./pages/MenuPage";
import MyOrders from "./pages/MyOrders";
import Kitchen from "./pages/Kitchen";
import AdminMenu from "./pages/AdminMenu";
import Reports from "./pages/Reports";
import Users from "./pages/Users";

const home = { customer: "/menu", kitchen: "/kitchen", admin: "/reports" };

export default function App() {
  const user = useSelector((s) => s.auth.user);
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Navigate to={user ? home[user.role] : "/login"} replace />} />
        <Route path="/login" element={user ? <Navigate to={home[user.role]} replace /> : <Login />} />
        <Route path="/register" element={user ? <Navigate to={home[user.role]} replace /> : <Register />} />
        <Route path="/menu" element={<ProtectedRoute roles={["customer", "admin"]}><MenuPage /></ProtectedRoute>} />
        <Route path="/orders" element={<ProtectedRoute roles={["customer"]}><MyOrders /></ProtectedRoute>} />
        <Route path="/kitchen" element={<ProtectedRoute roles={["kitchen", "admin"]}><Kitchen /></ProtectedRoute>} />
        <Route path="/admin/menu" element={<ProtectedRoute roles={["admin"]}><AdminMenu /></ProtectedRoute>} />
        <Route path="/reports" element={<ProtectedRoute roles={["admin"]}><Reports /></ProtectedRoute>} />
        <Route path="/users" element={<ProtectedRoute roles={["admin"]}><Users /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
