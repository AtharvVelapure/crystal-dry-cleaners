import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";

const API_URL = "https://shardai-drycleaners.onrender.com/api/admin/dashboard";
const SHOPS_API_URL = "https://shardai-drycleaners.onrender.com/api/admin/shops";
const CREATE_SHOP_API_URL = "https://shardai-drycleaners.onrender.com/api/admin/shops";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount || 0);
}

function getErrorMessage(err, fallback) {
  return (
    err.response?.data?.message ||
    err.response?.data?.detail ||
    fallback
  );
}

function AdminDashboard() {
  const navigate = useNavigate();

  const [dashboardData, setDashboardData] = useState(null);
  const [shops, setShops] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // These are the values currently shown in the filter controls.
  // They do not affect dashboard data until Apply Filter is clicked.
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");

  // Only these values are sent to the dashboard API.
  // Empty values mean all-time data.
  const [appliedFilters, setAppliedFilters] = useState({
    startDate: "",
    endDate: "",
    paymentMethod: "",
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add New Shop + Shop Account
  const [shopSubmitting, setShopSubmitting] = useState(false);
  const [shopMessage, setShopMessage] = useState("");
  const [shopError, setShopError] = useState("");

  const [newShopForm, setNewShopForm] = useState({
    shopName: "",
    address: "",
    phoneNumber: "",
    username: "",
    mobileNumber: "",
    email: "",
    password: "",
  });

  async function fetchDashboard(filters = appliedFilters) {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // Do not send empty date parameters. With no applied filters,
      // the backend returns all-time dashboard data.
      const params = {};

      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.paymentMethod) params.paymentMethod = filters.paymentMethod;

      const response = await axios.get(API_URL, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setDashboardData(response.data);
    } catch (err) {
      console.error("Dashboard API error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Your session is invalid or you do not have admin access.");
      } else {
        setError("Unable to load dashboard data. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function fetchShops() {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      const response = await axios.get(SHOPS_API_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setShops(response.data);
    } catch (err) {
      console.error("Shops API error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError("Your session is invalid or you do not have admin access.");
      } else {
        setError("Unable to load shop information. Please try again.");
      }
    }
  }

  useEffect(() => {
    fetchDashboard();
    fetchShops();
  }, []);

  function handleApplyFilter() {
    // A date range must contain both dates. Both can remain empty
    // when the admin wants all-time data (or only a payment-method filter).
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
      paymentMethod,
    };

    setAppliedFilters(filters);
    fetchDashboard(filters);
  }

  function handleResetFilter() {
    const emptyFilters = {
      startDate: "",
      endDate: "",
      paymentMethod: "",
    };

    setStartDate("");
    setEndDate("");
    setPaymentMethod("");
    setAppliedFilters(emptyFilters);
    fetchDashboard(emptyFilters);
  }

  function handleShopClick(shopId) {
    navigate(`/admin/shops/${shopId}`);
  }

  function handleNewShopFormChange(e) {
    const { name, value } = e.target;

    setNewShopForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  // Create a new shop and its login account together
  async function handleCreateShop(e) {
    e.preventDefault();

    setShopMessage("");
    setShopError("");

    const shopName = newShopForm.shopName.trim();
    const address = newShopForm.address.trim();
    const phoneNumber = newShopForm.phoneNumber.trim();
    const username = newShopForm.username.trim();
    const mobileNumber = newShopForm.mobileNumber.trim();
    const email = newShopForm.email.trim();

    if (
      !shopName ||
      !address ||
      !phoneNumber ||
      !username ||
      !mobileNumber ||
      !newShopForm.password
    ) {
      setShopError("Please complete all required fields.");
      return;
    }

    if (shopName.length > 100) {
      setShopError("Shop name cannot exceed 100 characters.");
      return;
    }

    if (address.length > 255) {
      setShopError("Address cannot exceed 255 characters.");
      return;
    }

    if (!/^\+?[0-9]{10,14}$/.test(phoneNumber)) {
      setShopError("Enter a valid shop phone number.");
      return;
    }

    if (username.length < 3 || username.length > 100) {
      setShopError("Username must contain 3 to 100 characters.");
      return;
    }

    if (!/^\+?[0-9]{10,15}$/.test(mobileNumber)) {
      setShopError("Enter a valid account mobile number.");
      return;
    }

    if (newShopForm.password.length < 8) {
      setShopError("Password must contain at least 8 characters.");
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setShopError("Enter a valid email address.");
      return;
    }

    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setShopSubmitting(true);

      const payload = {
        shopName,
        address,
        phoneNumber,
        username,
        mobileNumber,
        email: email || null,
        password: newShopForm.password,
      };

      const response = await axios.post(
        CREATE_SHOP_API_URL,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const createdShop = response.data.shop;
      const createdAccount = response.data.account;

      setShopMessage(
        `${createdShop.shopName} created successfully! Shop ID: ${createdShop.id}. Login account: ${createdAccount.username}.`
      );

      setNewShopForm({
        shopName: "",
        address: "",
        phoneNumber: "",
        username: "",
        mobileNumber: "",
        email: "",
        password: "",
      });

      // Refresh shops and dashboard data
      await Promise.all([
        fetchShops(),
        fetchDashboard(),
      ]);

    } catch (err) {
      console.error("Create shop error:", err);

      setShopError(
        getErrorMessage(
          err,
          "Unable to create shop. Please try again."
        )
      );
    } finally {
      setShopSubmitting(false);
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("username");
    localStorage.removeItem("role");
    localStorage.removeItem("shopId");

    navigate("/login", { replace: true });
  }

  const summary = dashboardData?.summary;

  return (
    <div className="admin-dashboard">

      {/* Mobile Top Navigation Bar */}
      <div className="mobile-topbar">
        <span style={{ fontWeight: 700, fontSize: "17px" }}>
          Shardai Sadi Steam Press
        </span>

        <button
          className="menu-toggle-btn"
          aria-label="Toggle Navigation Menu"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          {mobileMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`admin-sidebar ${mobileMenuOpen ? "open" : ""}`}>

        <div className="brand-wrapper">
          <div className="brand-icon">✦</div>

          <div>
            <h2 className="brand-title">Shardai</h2>
            <p className="brand-subtitle">Sadi Steam Press</p>
          </div>
        </div>

        <nav className="admin-nav">
          <a
            className="active"
            href="#dashboard"
            onClick={() => setMobileMenuOpen(false)}
          >
            Dashboard
          </a>

          <a
            href="#add-shop"
            onClick={() => setMobileMenuOpen(false)}
          >
            Add New Shop
          </a>

          <a
            href="#shops"
            onClick={() => setMobileMenuOpen(false)}
          >
            Shop Management
          </a>

          <a
            href="#reports"
            onClick={() => setMobileMenuOpen(false)}
          >
            Reports
          </a>
        </nav>

        <div className="sidebar-bottom">
          <button className="logout-btn" onClick={handleLogout}>
            <span>Sign Out</span>
          </button>
        </div>

      </aside>

      {/* Main Content Area */}
      <main className="admin-main" id="dashboard">

        <header className="dashboard-header">
          <div>
            <h1>Admin Dashboard</h1>
            <p>Real-time analytics and management portal</p>
          </div>

          <div className="admin-profile">
            <div className="admin-avatar">
              {(localStorage.getItem("username") || "A")[0].toUpperCase()}
            </div>

            <span>
              {localStorage.getItem("username") || "Administrator"}
            </span>
          </div>
        </header>

        {/* Filters */}
        <section className="dashboard-filters">

          <div className="filter-group">
            <label>From Date</label>

            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>To Date</label>

            <input
              type="date"
              value={endDate}
              min={startDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="filter-group">
            <label>Payment Method</label>

            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              <option value="">All Methods</option>
              <option value="CASH">Cash</option>
              <option value="UPI">UPI</option>
              <option value="CARD">Card</option>
            </select>
          </div>

          <button
            type="button"
            className="apply-btn"
            onClick={handleApplyFilter}
            disabled={loading}
          >
            {loading ? "Updating..." : "Apply Filter"}
          </button>

          <button
            type="button"
            className="apply-btn reset-filter-btn"
            onClick={handleResetFilter}
            disabled={loading}
          >
            Reset to All-Time
          </button>

        </section>

        <p className="filter-info-text">
          {appliedFilters.startDate && appliedFilters.endDate
            ? `Showing data from ${appliedFilters.startDate} to ${appliedFilters.endDate}${appliedFilters.paymentMethod ? ` • ${appliedFilters.paymentMethod}` : ""}.`
            : appliedFilters.paymentMethod
              ? `Showing all-time data for ${appliedFilters.paymentMethod}.`
              : "Showing all-time data. Select a date range and click Apply Filter to narrow the results."}
        </p>

        {/* Dashboard Error */}
        {error && (
          <div className="dashboard-error" role="alert">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && <div className="loading-box" />}

        {/* Dashboard Data */}
        {!loading && dashboardData && (
          <>
            {/* Primary Order Metrics */}
            <section className="summary-grid">

              <div className="summary-card">
                <p>Total Revenue</p>
                <h2>{formatCurrency(summary.totalRevenue)}</h2>
              </div>

              <div className="summary-card">
                <p>Total Orders</p>
                <h2>{summary.totalOrders}</h2>
              </div>

              <div className="summary-card">
                <p>Paid Orders</p>
                <h2>{summary.paidOrders}</h2>
              </div>

              <div className="summary-card">
                <p>Unpaid Orders</p>
                <h2>{summary.unpaidOrders}</h2>
              </div>

            </section>

            {/* Split Revenue Streams */}
            <section className="summary-grid two-cols">

              <div className="summary-card">
                <p>Customer Revenue</p>
                <h2>{formatCurrency(summary.customerRevenue)}</h2>
              </div>

              <div className="summary-card">
                <p>Vendor Revenue</p>
                <h2>{formatCurrency(summary.vendorRevenue)}</h2>
              </div>

            </section>

            {/* ADD NEW SHOP */}
            <section className="dashboard-section" id="add-shop">

              <div className="shop-section-heading">
                <div>
                  <h2>Add New Shop</h2>
                  <p>
                    Expand your business by adding new shop locations
                    and creating their login accounts.
                  </p>
                </div>

                <span className="shop-count">
                  Dynamic Shop Management
                </span>
              </div>

              {shopMessage && (
                <div className="account-success" role="status">
                  <span>✓</span>
                  {shopMessage}
                </div>
              )}

              {shopError && (
                <div className="account-error" role="alert">
                  <span>!</span>
                  {shopError}
                </div>
              )}

              <div className="account-form-card">

                <div className="account-card-heading">
                  <div>
                    <h3>Register New Shop</h3>
                    <p>
                      Shop details and login credentials will be created together.
                    </p>
                  </div>

                  <div className="account-heading-icon">✦</div>
                </div>

                <form onSubmit={handleCreateShop}>

                  <div className="account-form-grid">

                    <div className="filter-group">
                      <label htmlFor="new-shop-name">Shop Name *</label>

                      <input
                        id="new-shop-name"
                        type="text"
                        name="shopName"
                        placeholder="Example: Shardai Shop 6"
                        maxLength="100"
                        value={newShopForm.shopName}
                        onChange={handleNewShopFormChange}
                        disabled={shopSubmitting}
                        required
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-address">Shop Address *</label>

                      <input
                        id="new-shop-address"
                        type="text"
                        name="address"
                        placeholder="Enter complete shop address"
                        maxLength="255"
                        value={newShopForm.address}
                        onChange={handleNewShopFormChange}
                        disabled={shopSubmitting}
                        required
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-phone">
                        Shop Phone Number *
                      </label>

                      <input
                        id="new-shop-phone"
                        type="tel"
                        name="phoneNumber"
                        placeholder="Enter shop contact number"
                        maxLength="15"
                        value={newShopForm.phoneNumber}
                        onChange={handleNewShopFormChange}
                        disabled={shopSubmitting}
                        required
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-username">
                        Login Username *
                      </label>

                      <input
                        id="new-shop-username"
                        type="text"
                        name="username"
                        placeholder="Create login username"
                        minLength="3"
                        maxLength="100"
                        value={newShopForm.username}
                        onChange={handleNewShopFormChange}
                        autoComplete="off"
                        disabled={shopSubmitting}
                        required
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-mobile">
                        Account Mobile Number *
                      </label>

                      <input
                        id="new-shop-mobile"
                        type="tel"
                        name="mobileNumber"
                        placeholder="Enter owner's mobile number"
                        maxLength="16"
                        value={newShopForm.mobileNumber}
                        onChange={handleNewShopFormChange}
                        autoComplete="off"
                        disabled={shopSubmitting}
                        required
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-email">
                        Email Address (Optional)
                      </label>

                      <input
                        id="new-shop-email"
                        type="email"
                        name="email"
                        placeholder="Enter email address"
                        maxLength="150"
                        value={newShopForm.email}
                        onChange={handleNewShopFormChange}
                        autoComplete="off"
                        disabled={shopSubmitting}
                      />
                    </div>

                    <div className="filter-group">
                      <label htmlFor="new-shop-password">
                        Login Password *
                      </label>

                      <input
                        id="new-shop-password"
                        type="password"
                        name="password"
                        placeholder="Minimum 8 characters"
                        minLength="8"
                        value={newShopForm.password}
                        onChange={handleNewShopFormChange}
                        autoComplete="new-password"
                        disabled={shopSubmitting}
                        required
                      />

                      <small className="account-field-hint">
                        Share the login credentials securely with the shop owner.
                      </small>
                    </div>

                  </div>

                  <div className="account-form-footer">

                    <p>
                      A unique Shop ID will be generated automatically.
                      The account will receive the SHOP role.
                    </p>

                    <button
                      type="submit"
                      className="create-account-btn"
                      disabled={shopSubmitting}
                    >
                      {shopSubmitting
                        ? "Creating Shop..."
                        : "+ Add New Shop"}
                    </button>

                  </div>

                </form>
              </div>
            </section>

            {/* Shop Cards */}
            <section className="dashboard-section" id="shops">

              <div className="shop-section-heading">
                <div>
                  <h2>Shop Management</h2>
                  <p>
                    Select a location to inspect orders and operations.
                  </p>
                </div>

                <span className="shop-count">
                  {shops.length} Shops Registered
                </span>
              </div>

              <div className="admin-shop-grid">

                {shops.map((shop, index) => (
                  <button
                    type="button"
                    className="admin-shop-card"
                    key={shop.id}
                    onClick={() => handleShopClick(shop.id)}
                  >
                    <div className="admin-shop-card-top">

                      <div className="admin-shop-icon">
                        {index + 1}
                      </div>

                      <span
                        className={`shop-status ${
                          shop.active ? "shop-active" : "shop-inactive"
                        }`}
                      >
                        {shop.active ? "Active" : "Inactive"}
                      </span>

                    </div>

                    <h3>{shop.shopName}</h3>
                    <p>{shop.address}</p>

                    <p className="admin-shop-phone">
                      📞 {shop.phoneNumber}
                    </p>

                    <div className="admin-shop-card-footer">
                      <span>View Shop Details</span>
                      <span className="shop-arrow">→</span>
                    </div>

                  </button>
                ))}

                {shops.length === 0 && <p>No shops found.</p>}

              </div>
            </section>

            {/* Payment Method Breakdown */}
            <section className="dashboard-section" id="reports">

              <h2>Payment Method Breakdown</h2>
              <p>
                Breakdown across Cash, UPI, and Card transactions.
              </p>

              <div className="dashboard-table-wrapper">

                <table className="dashboard-table">

                  <thead>
                    <tr>
                      <th>Payment Method</th>
                      <th>Total Transactions</th>
                      <th>Total Revenue</th>
                    </tr>
                  </thead>

                  <tbody>
                    {dashboardData.paymentMethodRevenue?.map(
                      (payment, index) => (
                        <tr key={payment.paymentMethod || index}>

                          <td>
                            <span className="badge-payment">
                              {payment.paymentMethod}
                            </span>
                          </td>

                          <td>{payment.totalTransactions}</td>

                          <td style={{ fontWeight: 600 }}>
                            {formatCurrency(payment.totalRevenue)}
                          </td>

                        </tr>
                      )
                    )}

                    {dashboardData.paymentMethodRevenue?.length === 0 && (
                      <tr>
                        <td
                          colSpan="3"
                          style={{
                            textAlign: "center",
                            padding: "24px",
                          }}
                        >
                          No payment transactions recorded for this period.
                        </td>
                      </tr>
                    )}

                  </tbody>

                </table>

              </div>
            </section>

          </>
        )}

      </main>
    </div>
  );
}

export default AdminDashboard;