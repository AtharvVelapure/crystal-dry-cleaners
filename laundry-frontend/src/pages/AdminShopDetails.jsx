import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import "./AdminShopDetails.css";

const API_URL = "https://shardai-drycleaners.onrender.com/api/admin/shops";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

function AdminShopDetails() {
  const { shopId } = useParams();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [shop, setShop] = useState(null);
  const [overview, setOverview] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [orders, setOrders] = useState([]);
  const [revenue, setRevenue] = useState(null);

  // Date inputs are only draft values until Apply Filter is clicked.
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Empty applied filters mean all-time revenue.
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: "",
    endDate: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    loadShopData();
  }, [shopId]);

  async function loadShopData() {
    try {
      setLoading(true);
      setError("");

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [
        detailsResponse,
        customersResponse,
        vendorsResponse,
        ordersResponse,
      ] = await Promise.all([
        axios.get(`${API_URL}/${shopId}`, config),
        axios.get(`${API_URL}/${shopId}/customers`, config),
        axios.get(`${API_URL}/${shopId}/vendors`, config),
        axios.get(`${API_URL}/${shopId}/orders`, config),
      ]);

      setShop(detailsResponse.data.shop);
      setOverview(detailsResponse.data.overview);
      setCustomers(customersResponse.data);
      setVendors(vendorsResponse.data);
      setOrders(ordersResponse.data);
    } catch (err) {
      console.error("Shop details error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load shop information. Please check the backend."
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadRevenue(filters = appliedFilters) {
    try {
      setLoading(true);
      setError("");

      // Do not send empty date parameters. The backend should return
      // all-time revenue when no date filters are supplied.
      const params = {};

      if (filters.startDate) {
        params.startDate = filters.startDate;
      }

      if (filters.endDate) {
        params.endDate = filters.endDate;
      }

      const response = await axios.get(`${API_URL}/${shopId}/revenue`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setRevenue(response.data);
    } catch (err) {
      console.error("Shop revenue error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load revenue information."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleApplyFilter() {
    if ((startDate && !endDate) || (!startDate && endDate)) {
      setError("Please select both From Date and To Date.");
      return;
    }

    if (startDate && endDate && endDate < startDate) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    const filters = {
      startDate,
      endDate,
    };

    setAppliedFilters(filters);
    loadRevenue(filters);
  }

  function handleResetFilter() {
    const emptyFilters = {
      startDate: "",
      endDate: "",
    };

    setStartDate("");
    setEndDate("");
    setAppliedFilters(emptyFilters);
    loadRevenue(emptyFilters);
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("shopId");
    navigate("/login", { replace: true });
  }

  if (loading && !shop) {
    return (
      <div className="shop-details-message">
        Loading shop information...
      </div>
    );
  }

  if (error && !shop) {
    return (
      <div className="shop-details-message">
        <p>{error}</p>
        <button onClick={() => navigate("/admin-dashboard")}>
          Back to Dashboard
        </button>
      </div>
    );
  }

  const tabs = ["overview", "customers", "vendors", "orders", "revenue"];

  return (
    <div className="admin-shop-details">
      <header className="shop-details-header">
        <div>
          <button
            className="back-button"
            onClick={() => navigate("/admin-dashboard")}
          >
            ← Back to Dashboard
          </button>

          <h1>{shop?.shopName || "Shop Details"}</h1>
          <p>
            {shop?.address} · {shop?.phoneNumber}
          </p>
        </div>

        <button className="details-logout" onClick={handleLogout}>
          Sign Out
        </button>
      </header>

      <nav className="shop-details-tabs">
        {tabs.map((tab) => (
          <button
            key={tab}
            className={activeTab === tab ? "selected" : ""}
            onClick={() => {
              setActiveTab(tab);
              setError("");

              // First visit uses empty appliedFilters, so this loads
              // all-time revenue. Draft date inputs do not affect the API.
              if (tab === "revenue") {
                loadRevenue();
              }
            }}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </nav>

      {error && <div className="details-error">{error}</div>}

      {loading && <p className="details-loading">Loading...</p>}

      {!loading && activeTab === "overview" && overview && (
        <section className="details-content">
          <h2>Shop Overview</h2>

          <div className="details-summary-grid">
            <div className="details-summary-card">
              <span>Total Orders</span>
              <strong>{overview.totalOrders}</strong>
            </div>
            <div className="details-summary-card">
              <span>Completed Orders</span>
              <strong>{overview.completedOrders}</strong>
            </div>
            <div className="details-summary-card">
              <span>Pending Orders</span>
              <strong>{overview.pendingOrders}</strong>
            </div>
            <div className="details-summary-card">
              <span>Cancelled Orders</span>
              <strong>{overview.cancelledOrders}</strong>
            </div>
            <div className="details-summary-card">
              <span>Paid Orders</span>
              <strong>{overview.paidOrders}</strong>
            </div>
            <div className="details-summary-card">
              <span>Unpaid Orders</span>
              <strong>{overview.unpaidOrders}</strong>
            </div>
          </div>
        </section>
      )}

      {!loading && activeTab === "customers" && (
        <section className="details-content">
          <h2>Customers ({customers.length})</h2>
          <div className="details-table-wrapper">
            <table className="details-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Mobile Number</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td>{customer.customerName}</td>
                    <td>{customer.mobileNumber}</td>
                    <td>{customer.address || "—"}</td>
                  </tr>
                ))}
                {customers.length === 0 && (
                  <tr>
                    <td colSpan="3">No customers found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && activeTab === "vendors" && (
        <section className="details-content">
          <h2>Vendors ({vendors.length})</h2>
          <div className="details-table-wrapper">
            <table className="details-table">
              <thead>
                <tr>
                  <th>Business Name</th>
                  <th>Contact Person</th>
                  <th>Mobile Number</th>
                  <th>Address</th>
                </tr>
              </thead>
              <tbody>
                {vendors.map((vendor) => (
                  <tr key={vendor.id}>
                    <td>{vendor.businessName}</td>
                    <td>{vendor.contactPerson}</td>
                    <td>{vendor.mobileNumber}</td>
                    <td>{vendor.address || "—"}</td>
                  </tr>
                ))}
                {vendors.length === 0 && (
                  <tr>
                    <td colSpan="4">No vendors found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && activeTab === "orders" && (
        <section className="details-content">
          <h2>Orders ({orders.length})</h2>
          <div className="details-table-wrapper">
            <table className="details-table">
              <thead>
                <tr>
                  <th>Order Number</th>
                  <th>Customer / Vendor</th>
                  <th>Order Date</th>
                  <th>Items</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Payment</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id}>
                    <td>{order.orderNumber}</td>
                    <td>
                      {order.customerName || order.vendorName || "—"}
                    </td>
                    <td>
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString("en-IN")
                        : "—"}
                    </td>
                    <td>
                      {order.items?.map((item) => (
                        <div key={item.id}>
                          {item.clothingTypeName} - {item.serviceName} ×{" "}
                          {item.quantity}
                        </div>
                      ))}
                    </td>
                    <td>{formatCurrency(order.totalAmount)}</td>
                    <td>
                      <span className="details-status">
                        {order.orderStatus}
                      </span>
                    </td>
                    <td>{order.paid ? "Paid" : "Unpaid"}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr>
                    <td colSpan="7">No orders found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {!loading && activeTab === "revenue" && (
        <section className="details-content">
          <h2>Revenue Report</h2>

          <div className="revenue-date-filters">
            <label>
              From Date
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </label>

            <label>
              To Date
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </label>

            <button
              type="button"
              onClick={handleApplyFilter}
              disabled={loading}
            >
              Apply Filter
            </button>

            <button
              type="button"
              onClick={handleResetFilter}
              disabled={loading}
            >
              Reset to All-Time
            </button>
          </div>

          {revenue && (
            <>
              <div className="details-summary-grid">
                <div className="details-summary-card">
                  <span>Total Revenue</span>
                  <strong>
                    {formatCurrency(revenue.summary?.totalRevenue)}
                  </strong>
                </div>
                <div className="details-summary-card">
                  <span>Customer Revenue</span>
                  <strong>
                    {formatCurrency(revenue.summary?.customerRevenue)}
                  </strong>
                </div>
                <div className="details-summary-card">
                  <span>Vendor Revenue</span>
                  <strong>
                    {formatCurrency(revenue.summary?.vendorRevenue)}
                  </strong>
                </div>
                <div className="details-summary-card">
                  <span>Total Orders</span>
                  <strong>{revenue.summary?.totalOrders ?? 0}</strong>
                </div>
              </div>

              <h3>Payment Method Breakdown</h3>
              <div className="details-table-wrapper">
                <table className="details-table">
                  <thead>
                    <tr>
                      <th>Payment Method</th>
                      <th>Transactions</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenue.paymentMethodRevenue?.map((payment) => (
                      <tr key={payment.paymentMethod}>
                        <td>{payment.paymentMethod}</td>
                        <td>{payment.totalTransactions}</td>
                        <td>{formatCurrency(payment.totalRevenue)}</td>
                      </tr>
                    ))}
                    {!revenue.paymentMethodRevenue?.length && (
                      <tr>
                        <td colSpan="3">
                          No payments found for this period.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}

export default AdminShopDetails;
