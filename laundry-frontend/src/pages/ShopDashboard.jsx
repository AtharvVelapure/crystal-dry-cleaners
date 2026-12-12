import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  RefreshCw,
  IndianRupee,
  CalendarCheck,
  ClipboardList,
  CheckCircle2,
  Clock,
} from "lucide-react";
import ShopLayout from "./ShopLayout";
import "./ShopDashboard.css";

function ShopDashboard() {
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const username = localStorage.getItem("username");
  const shopId = localStorage.getItem("shopId");

  async function fetchOrders() {
    const token = localStorage.getItem("token");

    if (!token || localStorage.getItem("role") !== "SHOP") {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        "https://shardai-drycleaners.onrender.com/api/orders",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setOrders(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Shop dashboard error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Your session is invalid or expired. Please log in again.");
      } else {
        setError("Unable to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOrders();
  }, []);

  function isToday(dateValue) {
    if (!dateValue) return false;

    const date = new Date(dateValue);
    const today = new Date();

    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  function formatDate(dateValue) {
    if (!dateValue) return "—";

    return new Date(dateValue).toLocaleDateString("en-IN");
  }

  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));
  }

  const todayOrders = orders.filter((order) => isToday(order.orderDate));
  const paidOrders = orders.filter((order) => order.paid === true);
  const unpaidOrders = orders.filter((order) => order.paid !== true);

  const todayRevenue = paidOrders
    .filter((order) => isToday(order.orderDate))
    .reduce((total, order) => total + Number(order.totalAmount || 0), 0);

  const recentOrders = [...orders]
    .sort(
      (a, b) =>
        new Date(b.orderDate || 0) - new Date(a.orderDate || 0)
    )
    .slice(0, 5);

  return (
    <ShopLayout>
      <main className="shop-main">
        <header className="shop-header">
          <div>
            <span className="shop-breadcrumb">SHOP / OVERVIEW</span>
            <h1>Shop Dashboard</h1>
            <p>Welcome back! Here's your shop's daily performance and recent orders.</p>
          </div>

          <div className="shop-header-actions">
            <div className="shop-header-tag">
              {shopId ? `Shop ${shopId}` : "Shop Account"}
              {username ? ` • ${username}` : ""}
            </div>

            <button
              className="shop-refresh-btn"
              onClick={fetchOrders}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </header>

        {error && (
          <div className="shop-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="shop-loading-card">Loading dashboard...</div>
        ) : (
          <>
            {/* KPI Summary Cards */}
            <section className="shop-summary-grid">
              <div className="shop-summary-card featured">
                <div className="shop-card-icon">
                  <IndianRupee size={20} />
                </div>
                <span className="shop-card-label">Today's Revenue</span>
                <h2>{formatCurrency(todayRevenue)}</h2>
                <small>Paid orders created today</small>
              </div>

              <div className="shop-summary-card">
                <div className="shop-card-icon">
                  <CalendarCheck size={20} />
                </div>
                <span className="shop-card-label">Today's Orders</span>
                <h2>{todayOrders.length}</h2>
                <small>Orders booked today</small>
              </div>

              <div className="shop-summary-card">
                <div className="shop-card-icon">
                  <ClipboardList size={20} />
                </div>
                <span className="shop-card-label">Total Orders</span>
                <h2>{orders.length}</h2>
                <small>All-time shop orders</small>
              </div>

              <div className="shop-summary-card">
                <div className="shop-card-icon">
                  <CheckCircle2 size={20} />
                </div>
                <span className="shop-card-label">Paid Orders</span>
                <h2>{paidOrders.length}</h2>
                <small>Successfully settled</small>
              </div>

              <div className="shop-summary-card">
                <div className="shop-card-icon">
                  <Clock size={20} />
                </div>
                <span className="shop-card-label">Unpaid Orders</span>
                <h2>{unpaidOrders.length}</h2>
                <small>Pending payment collection</small>
              </div>
            </section>

            {/* Recent Orders Table Card */}
            <section className="shop-orders-card">
              <div className="shop-orders-heading">
                <div>
                  <h2>Recent Orders</h2>
                  <p>Latest 5 orders placed at your branch.</p>
                </div>
              </div>

              {recentOrders.length === 0 ? (
                <div className="shop-empty">
                  No orders found. Your recent orders will appear here.
                </div>
              ) : (
                <div className="shop-table-wrapper">
                  <table className="shop-table">
                    <thead>
                      <tr>
                        <th>ORDER NUMBER</th>
                        <th>CUSTOMER / VENDOR</th>
                        <th>ORDER DATE</th>
                        <th>AMOUNT</th>
                        <th>STATUS</th>
                        <th>PAYMENT</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentOrders.map((order) => (
                        <tr key={order.id}>
                          <td className="shop-order-number">
                            {order.orderNumber}
                          </td>

                          <td>
                            {order.customerName ||
                              order.vendorName ||
                              "—"}
                          </td>

                          <td>{formatDate(order.orderDate)}</td>

                          <td className="shop-order-amount">
                            {formatCurrency(order.totalAmount)}
                          </td>

                          <td>
                            <span
                              className={`shop-status ${String(
                                order.orderStatus || ""
                              ).toLowerCase()}`}
                            >
                              {order.orderStatus}
                            </span>
                          </td>

                          <td>
                            <span
                              className={
                                order.paid ? "shop-paid" : "shop-unpaid"
                              }
                            >
                              {order.paid ? "Paid" : "Unpaid"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </ShopLayout>
  );
}

export default ShopDashboard;