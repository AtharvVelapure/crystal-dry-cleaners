
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ShopDashboard from "./pages/ShopDashboard";
import CustomerManagement from "./pages/CustomerManagement";
import VendorManagement from "./pages/VendorManagement";
import OrderManagement from "./pages/OrderManagement";
import RevenueManagement from "./pages/RevenueManagement";
import AdminShopDetails from "./pages/AdminShopDetails";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />

        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/shop-dashboard" element={<ShopDashboard />} />

        <Route path="/customers" element={<CustomerManagement />} />
        <Route path="/vendors" element={<VendorManagement />} />
        <Route path="/orders" element={<OrderManagement />} />
        <Route path="/revenue" element={<RevenueManagement />} />

        <Route
          path="/admin/shops/:shopId"
          element={<AdminShopDetails />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
