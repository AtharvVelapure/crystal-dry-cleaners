import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Search,
  Plus,
  Pencil,
  X,
  Users,
  RefreshCw,
} from "lucide-react";
import ShopLayout from "./ShopLayout";
import "./CustomerManagement.css";

function CustomerManagement() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchMobile, setSearchMobile] = useState("");
  const [searching, setSearching] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    customerName: "",
    mobileNumber: "",
    address: "",
  });

  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: "https://shardai-drycleaners.onrender.com/api",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  useEffect(() => {
    if (!token || localStorage.getItem("role") !== "SHOP") {
      navigate("/login");
      return;
    }

    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/customers");
      setCustomers(response.data);
    } catch (err) {
      console.error("Customer loading error:", err);
      handleApiError(err, "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  }

  function handleApiError(err, defaultMessage) {
    if (err.response?.status === 401 || err.response?.status === 403) {
      setError("Your session is invalid or expired. Please log in again.");
    } else {
      setError(err.response?.data?.message || defaultMessage);
    }
  }

  function openAddForm() {
    setEditingCustomer(null);
    setFormData({
      customerName: "",
      mobileNumber: "",
      address: "",
    });
    setShowForm(true);
    setError("");
  }

  function openEditForm(customer) {
    setEditingCustomer(customer);
    setFormData({
      customerName: customer.customerName || "",
      mobileNumber: customer.mobileNumber || "",
      address: customer.address || "",
    });
    setShowForm(true);
    setError("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingCustomer(null);
    setError("");
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.customerName.trim() || !formData.mobileNumber.trim()) {
      setError("Customer name and mobile number are required.");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(formData.mobileNumber.trim())) {
      setError("Enter a valid mobile number (10 to 15 digits).");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const requestData = {
        customerName: formData.customerName.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        address: formData.address.trim(),
      };

      if (editingCustomer) {
        await api.put(
          `/customers/${editingCustomer.id}`,
          requestData
        );
      } else {
        await api.post("/customers", requestData);
      }

      closeForm();
      setSearchMobile("");
      await fetchCustomers();
    } catch (err) {
      console.error("Customer save error:", err);
      handleApiError(err, "Unable to save customer.");
    } finally {
      setSaving(false);
    }
  }

  async function handleSearch(event) {
    event.preventDefault();

    const mobile = searchMobile.trim();

    if (!mobile) {
      fetchCustomers();
      return;
    }

    try {
      setSearching(true);
      setError("");

      const response = await api.get("/customers/search", {
        params: { mobileNumber: mobile },
      });

      setCustomers(response.data ? [response.data] : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setCustomers([]);
      } else {
        handleApiError(err, "Unable to search customers.");
      }
    } finally {
      setSearching(false);
    }
  }

  async function handleRefresh() {
    setSearchMobile("");
    await fetchCustomers();
  }

  return (
    <ShopLayout>
      <main className="customer-main">
        <header className="customer-header">
          <div>
            <span className="customer-breadcrumb">SHOP / MANAGEMENT</span>
            <h1>Customer Management</h1>
            <p>Manage your shop's customer information.</p>
          </div>

          <div className="customer-header-tag">Shop Account</div>
        </header>

        {error && !showForm && (
          <div className="customer-error">
            {error}
          </div>
        )}

        <section className="customer-toolbar">
          <form className="customer-search" onSubmit={handleSearch}>
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by mobile number..."
              value={searchMobile}
              onChange={(event) => setSearchMobile(event.target.value)}
            />

            <button type="submit" disabled={searching}>
              {searching ? "Searching..." : "Search"}
            </button>
          </form>

          <div className="customer-toolbar-actions">
            <button
              className="customer-refresh-btn"
              onClick={handleRefresh}
              disabled={loading}
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button className="customer-add-btn" onClick={openAddForm}>
              <Plus size={18} />
              Add Customer
            </button>
          </div>
        </section>

        <section className="customer-stats">
          <div className="customer-stat-icon">
            <Users size={23} />
          </div>

          <div>
            <span>Total Customers</span>
            <h2>{customers.length}</h2>
          </div>
        </section>

        <section className="customer-table-card">
          <div className="customer-table-heading">
            <div>
              <h2>Customer List</h2>
              <p>View and manage your registered customers.</p>
            </div>
          </div>

          {loading ? (
            <div className="customer-empty">Loading customers...</div>
          ) : customers.length === 0 ? (
            <div className="customer-empty">
              No customers found. Add your first customer.
            </div>
          ) : (
            <div className="customer-table-wrapper">
              <table className="customer-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>CUSTOMER NAME</th>
                    <th>MOBILE NUMBER</th>
                    <th>ADDRESS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>
                  {customers.map((customer) => (
                    <tr key={customer.id}>
                      <td>{customer.id}</td>
                      <td className="customer-name-cell">
                        {customer.customerName}
                      </td>
                      <td>{customer.mobileNumber}</td>
                      <td>{customer.address || "—"}</td>
                      <td>
                        <button
                          className="customer-edit-btn"
                          onClick={() => openEditForm(customer)}
                          title="Edit customer"
                        >
                          <Pencil size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {showForm && (
        <div className="customer-modal-overlay">
          <div className="customer-modal">
            <div className="customer-modal-header">
              <div>
                <span>CUSTOMER DETAILS</span>
                <h2>
                  {editingCustomer ? "Edit Customer" : "Add New Customer"}
                </h2>
              </div>

              <button
                onClick={closeForm}
                className="customer-modal-close"
              >
                <X size={21} />
              </button>
            </div>

            {error && <div className="customer-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label>Customer Name *</label>
              <input
                type="text"
                name="customerName"
                placeholder="Enter customer name"
                value={formData.customerName}
                onChange={handleInputChange}
                required
              />

              <label>Mobile Number *</label>
              <input
                type="tel"
                name="mobileNumber"
                placeholder="Enter mobile number"
                value={formData.mobileNumber}
                onChange={handleInputChange}
                required
              />

              <label>Address</label>
              <textarea
                name="address"
                placeholder="Enter address"
                value={formData.address}
                onChange={handleInputChange}
                rows="3"
              />

              <div className="customer-modal-actions">
                <button
                  type="button"
                  className="customer-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingCustomer
                    ? "Update Customer"
                    : "Save Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ShopLayout>
  );
}

export default CustomerManagement;