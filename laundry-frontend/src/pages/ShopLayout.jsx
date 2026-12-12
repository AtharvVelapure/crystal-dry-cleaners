import { NavLink, useNavigate } from "react-router-dom";
import {
  IndianRupee,
  Users,
  Store,
  ClipboardList,
  LayoutDashboard,
  LogOut,
} from "lucide-react";
import "./ShopLayout.css";

function ShopLayout({ children }) {
  const navigate = useNavigate();

  const username = localStorage.getItem("username");
  const shopId = localStorage.getItem("shopId");

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("shopId");
    navigate("/login", { replace: true });
  }

  return (
    <div className="shop-layout">
      <aside className="shared-shop-sidebar">
        <div className="shared-shop-brand">
          <div className="shared-shop-brand-icon">SS</div>
          <div>
            <h2>Shardai</h2>
            <span>SADI STEAM PRESS</span>
          </div>
        </div>

        <div className="shared-shop-sidebar-label">MAIN MENU</div>

        <nav className="shared-shop-nav">
          <NavLink to="/shop-dashboard" end>
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>
          <NavLink to="/customers">
            <Users size={18} />
            Customers
          </NavLink>
          <NavLink to="/vendors">
            <Store size={18} />
            Vendors
          </NavLink>
          <NavLink to="/orders">
            <ClipboardList size={18} />
            Orders
          </NavLink>
          <NavLink to="/revenue">
            <IndianRupee size={18} />
            Revenue
          </NavLink>
        </nav>

        <div className="shared-shop-sidebar-bottom">
          <div className="shared-shop-user">
            <div className="shared-shop-avatar">
              {username?.charAt(0).toUpperCase() || "S"}
            </div>
            <div>
              <strong>{username || "Shop User"}</strong>
              <span>Shop {shopId || ""} Account</span>
            </div>
          </div>

          <button className="shared-shop-logout" onClick={handleLogout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <main className="shared-shop-content">{children}</main>
    </div>
  );
}

export default ShopLayout;