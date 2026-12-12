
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
  Store,
} from "lucide-react";
import ShopLayout from "./ShopLayout";
import "./VendorManagement.css";

function VendorManagement() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: "https://shardai-drycleaners.onrender.com/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchMobile, setSearchMobile] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    businessName: "",
    contactPerson: "",
    mobileNumber: "",
    address: "",
  });

  useEffect(() => {
    if (!token || localStorage.getItem("role") !== "SHOP") {
      navigate("/login");
      return;
    }
    fetchVendors();
  }, []);

  const fetchVendors = async () => {
    try {
      setLoading(true);
      setError("");
      const response = await api.get("/vendors");
      setVendors(response.data);
    } catch (err) {
      handleApiError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApiError = (err) => {
    if (err.response?.status === 401 || err.response?.status === 403) {
      setError("Session expired or access denied. Please login again.");
    } else {
      setError(
        err.response?.data?.message ||
        "Something went wrong. Please try again."
      );
    }
  };

  const openAddForm = () => {
    setEditingVendor(null);
    setFormData({
      businessName: "",
      contactPerson: "",
      mobileNumber: "",
      address: "",
    });
    setError("");
    setShowForm(true);
  };

  const openEditForm = (vendor) => {
    setEditingVendor(vendor);
    setFormData({
      businessName: vendor.businessName || "",
      contactPerson: vendor.contactPerson || "",
      mobileNumber: vendor.mobileNumber || "",
      address: vendor.address || "",
    });
    setError("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.businessName.trim() ||
      !formData.contactPerson.trim() ||
      !formData.mobileNumber.trim()
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (!/^[0-9]{10,15}$/.test(formData.mobileNumber.trim())) {
      setError("Enter a valid mobile number (10–15 digits).");
      return;
    }

    try {
      setSaving(true);
      setError("");

      if (editingVendor) {
        await api.put(`/vendors/${editingVendor.id}`, formData);
      } else {
        await api.post("/vendors", formData);
      }

      setShowForm(false);
      setEditingVendor(null);
      setSearchMobile("");
      setFormData({
        businessName: "",
        contactPerson: "",
        mobileNumber: "",
        address: "",
      });

      await fetchVendors();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchMobile.trim()) {
      fetchVendors();
      return;
    }

    try {
      setLoading(true);
      setError("");

      const response = await api.get("/vendors/search", {
        params: { mobileNumber: searchMobile.trim() },
      });

      setVendors(response.data ? [response.data] : []);
    } catch (err) {
      if (err.response?.status === 404) {
        setVendors([]);
      } else {
        handleApiError(err);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    setSearchMobile("");
    fetchVendors();
  };

  return (
    <ShopLayout>
      <main className="vendor-main">
        <header className="vendor-header">
          <div>
            <span className="vendor-breadcrumb">SHOP / MANAGEMENT</span>
            <h1>Vendor Management</h1>
            <p>Manage your business vendors and their details.</p>
          </div>
          <div className="vendor-header-tag">Shop Account</div>
        </header>

        {error && !showForm && (
          <div className="vendor-error">
            {error}
          </div>
        )}

        <section className="vendor-toolbar">
          <form className="vendor-search" onSubmit={handleSearch}>
            <Search size={19} />
            <input
              type="text"
              placeholder="Search by mobile number..."
              value={searchMobile}
              onChange={(e) => setSearchMobile(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>

          <div className="vendor-toolbar-actions">
            <button className="vendor-refresh-btn" onClick={handleRefresh}>
              <RefreshCw size={17} />
              Refresh
            </button>
            <button className="vendor-add-btn" onClick={openAddForm}>
              <Plus size={18} />
              Add Vendor
            </button>
          </div>
        </section>

        <section className="vendor-stats">
          <div className="vendor-stat-icon">
            <Store size={23} />
          </div>
          <div>
            <span>Total Vendors</span>
            <h2>{vendors.length}</h2>
          </div>
        </section>

        <section className="vendor-table-card">
          <div className="vendor-table-heading">
            <div>
              <h2>Vendor List</h2>
              <p>View and manage your registered vendors.</p>
            </div>
          </div>

          {loading ? (
            <div className="vendor-empty">Loading vendors...</div>
          ) : vendors.length === 0 ? (
            <div className="vendor-empty">
              No vendors found. Add your first vendor.
            </div>
          ) : (
            <div className="vendor-table-wrapper">
              <table className="vendor-table">
                <thead>
                  <tr>
                    <th>BUSINESS NAME</th>
                    <th>CONTACT PERSON</th>
                    <th>MOBILE NUMBER</th>
                    <th>ADDRESS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>
                <tbody>
                  {vendors.map((vendor) => (
                    <tr key={vendor.id}>
                      <td className="vendor-business-name">
                        {vendor.businessName}
                      </td>
                      <td>{vendor.contactPerson}</td>
                      <td>{vendor.mobileNumber}</td>
                      <td>{vendor.address || "—"}</td>
                      <td>
                        <button
                          className="vendor-edit-btn"
                          onClick={() => openEditForm(vendor)}
                          title="Edit vendor"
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
        <div className="vendor-modal-overlay">
          <div className="vendor-modal">
            <div className="vendor-modal-header">
              <div>
                <span>VENDOR DETAILS</span>
                <h2>{editingVendor ? "Edit Vendor" : "Add New Vendor"}</h2>
              </div>
              <button
                className="vendor-modal-close"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
              >
                <X size={21} />
              </button>
            </div>

            {error && <div className="vendor-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <label>Business Name *</label>
              <input
                name="businessName"
                value={formData.businessName}
                onChange={handleChange}
                placeholder="Enter business name"
              />

              <label>Contact Person *</label>
              <input
                name="contactPerson"
                value={formData.contactPerson}
                onChange={handleChange}
                placeholder="Enter contact person"
              />

              <label>Mobile Number *</label>
              <input
                name="mobileNumber"
                value={formData.mobileNumber}
                onChange={handleChange}
                placeholder="Enter mobile number"
              />

              <label>Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter address"
                rows="3"
              />

              <div className="vendor-modal-actions">
                <button
                  type="button"
                  className="vendor-cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving}>
                  {saving
                    ? "Saving..."
                    : editingVendor
                    ? "Update Vendor"
                    : "Save Vendor"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </ShopLayout>
  );
}

export default VendorManagement;
