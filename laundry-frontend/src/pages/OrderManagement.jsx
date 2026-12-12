
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Plus,
  Search,
  RefreshCw,
  Pencil,
  X,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import ShopLayout from "./ShopLayout";
import "./OrderManagement.css";

function OrderManagement() {
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const api = axios.create({
    baseURL: "https://shardai-drycleaners.onrender.com/api",
    headers: { Authorization: `Bearer ${token}` },
  });

  const [orders, setOrders] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [clothingTypes, setClothingTypes] = useState([]);
  const [services, setServices] = useState([]);
  const [dropdownLoading, setDropdownLoading] = useState({ clothingTypes: false, services: false });
  const [dropdownErrors, setDropdownErrors] = useState({ clothingTypes: "", services: "" });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchText, setSearchText] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [orderType, setOrderType] = useState("CUSTOMER");
  const [partySearch, setPartySearch] = useState("");
  const [showPartyForm, setShowPartyForm] = useState(false);
  const [savingParty, setSavingParty] = useState(false);
  const [partyFormData, setPartyFormData] = useState({
    customerName: "",
    businessName: "",
    contactPerson: "",
    mobileNumber: "",
    address: "",
  });

  // Payment popup states
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [processingPayment, setProcessingPayment] = useState(false);

  const [formData, setFormData] = useState({
    customerId: "",
    vendorId: "",
    expectedDelivery: "",
    items: [
      {
        clothingTypeId: "",
        serviceId: "",
        quantity: 1,
        unitPrice: "",
      },
    ],
  });

  useEffect(() => {
    if (!token || localStorage.getItem("role") !== "SHOP") {
      navigate("/login");
      return;
    }

    loadInitialData();
  }, []);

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

  // Load each resource independently. A failure in orders/customers/vendors
  // must not prevent the clothing type and service dropdowns from loading.
  const loadInitialData = async () => {
    setLoading(true);
    setError("");
    setDropdownLoading({ clothingTypes: true, services: true });
    setDropdownErrors({ clothingTypes: "", services: "" });

    const getList = async (url, label) => {
      const response = await api.get(url);
      const data = response.data;
      if (!Array.isArray(data)) {
        throw new Error(`${label} API returned an unexpected response. Expected a JSON array.`);
      }
      return data;
    };

    const results = await Promise.allSettled([
      getList("/orders", "Orders"),
      getList("/customers", "Customers"),
      getList("/vendors", "Vendors"),
      getList("/clothing-types", "Clothing types"),
      getList("/services", "Services"),
    ]);

    const [ordersResult, customersResult, vendorsResult, clothingResult, servicesResult] = results;

    if (ordersResult.status === "fulfilled") setOrders(ordersResult.value);
    else setError(`Orders could not be loaded: ${ordersResult.reason?.response?.status || ordersResult.reason?.message || "Request failed"}`);

    if (customersResult.status === "fulfilled") setCustomers(customersResult.value);
    else setError((previous) => previous || `Customers could not be loaded: ${customersResult.reason?.response?.status || customersResult.reason?.message || "Request failed"}`);

    if (vendorsResult.status === "fulfilled") setVendors(vendorsResult.value);
    else setError((previous) => previous || `Vendors could not be loaded: ${vendorsResult.reason?.response?.status || vendorsResult.reason?.message || "Request failed"}`);

    if (clothingResult.status === "fulfilled") {
      setClothingTypes(clothingResult.value);
    } else {
      const status = clothingResult.reason?.response?.status;
      setDropdownErrors((previous) => ({
        ...previous,
        clothingTypes: status
          ? `Unable to load clothing types (HTTP ${status}). Check your login token and backend security rules.`
          : clothingResult.reason?.message || "Unable to load clothing types.",
      }));
    }

    if (servicesResult.status === "fulfilled") {
      setServices(servicesResult.value);
    } else {
      const status = servicesResult.reason?.response?.status;
      setDropdownErrors((previous) => ({
        ...previous,
        services: status
          ? `Unable to load services (HTTP ${status}). Check your login token and backend security rules.`
          : servicesResult.reason?.message || "Unable to load services.",
      }));
    }

    setDropdownLoading({ clothingTypes: false, services: false });
    setLoading(false);
  };

  const resetForm = () => {
    setOrderType("CUSTOMER");
    setPartySearch("");
    setShowPartyForm(false);
    setPartyFormData({
      customerName: "",
      businessName: "",
      contactPerson: "",
      mobileNumber: "",
      address: "",
    });
    setFormData({
      customerId: "",
      vendorId: "",
      expectedDelivery: "",
      items: [
        {
          clothingTypeId: "",
          serviceId: "",
          quantity: 1,
          unitPrice: "",
        },
      ],
    });
    setError("");
  };

  const openForm = () => {
    resetForm();
    setShowForm(true);
  };

  const normalizedPartySearch = partySearch.trim().toLowerCase();
  const filteredCustomers = customers.filter((customer) =>
    `${customer.customerName || ""} ${customer.mobileNumber || ""}`
      .toLowerCase()
      .includes(normalizedPartySearch)
  );
  const filteredVendors = vendors.filter((vendor) =>
    `${vendor.businessName || ""} ${vendor.contactPerson || ""} ${vendor.mobileNumber || ""}`
      .toLowerCase()
      .includes(normalizedPartySearch)
  );

  const selectParty = (party) => {
    setFormData((previous) => ({
      ...previous,
      customerId: orderType === "CUSTOMER" ? String(party.id) : "",
      vendorId: orderType === "VENDOR" ? String(party.id) : "",
    }));
    setPartySearch(
      orderType === "CUSTOMER"
        ? `${party.customerName} - ${party.mobileNumber}`
        : `${party.businessName} - ${party.mobileNumber}`
    );
    setShowPartyForm(false);
    setError("");
  };

  const openPartyForm = () => {
    setPartyFormData({
      customerName: orderType === "CUSTOMER" ? partySearch.trim() : "",
      businessName: orderType === "VENDOR" ? partySearch.trim() : "",
      contactPerson: "",
      mobileNumber: "",
      address: "",
    });
    setShowPartyForm(true);
    setError("");
  };

  const handleCreateParty = async (event) => {
    event.preventDefault();
    const isCustomer = orderType === "CUSTOMER";
    const name = isCustomer
      ? partyFormData.customerName.trim()
      : partyFormData.businessName.trim();
    const mobile = partyFormData.mobileNumber.trim();

    if (!name || !mobile || (!isCustomer && !partyFormData.contactPerson.trim())) {
      setError(isCustomer
        ? "Customer name and mobile number are required."
        : "Business name, contact person and mobile number are required.");
      return;
    }
    if (!/^[0-9]{10,15}$/.test(mobile)) {
      setError("Enter a valid mobile number (10 to 15 digits).");
      return;
    }

    try {
      setSavingParty(true);
      setError("");
      if (isCustomer) {
        await api.post("/customers", {
          customerName: name,
          mobileNumber: mobile,
          address: partyFormData.address.trim(),
        });
        const response = await api.get("/customers");
        setCustomers(response.data);
        const created = response.data.find((item) => item.mobileNumber === mobile);
        if (!created) throw new Error("Customer was saved, but could not be selected. Please search and select the customer.");
        selectParty(created);
      } else {
        await api.post("/vendors", {
          businessName: name,
          contactPerson: partyFormData.contactPerson.trim(),
          mobileNumber: mobile,
          address: partyFormData.address.trim(),
        });
        const response = await api.get("/vendors");
        setVendors(response.data);
        const created = response.data.find((item) => item.mobileNumber === mobile);
        if (!created) throw new Error("Vendor was saved, but could not be selected. Please search and select the vendor.");
        selectParty(created);
      }
      setShowPartyForm(false);
    } catch (err) {
      if (err.message && !err.response) setError(err.message);
      else handleApiError(err);
    } finally {
      setSavingParty(false);
    }
  };

  const handleItemChange = (index, field, value) => {
    const updatedItems = [...formData.items];

    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value,
    };

    setFormData({ ...formData, items: updatedItems });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          clothingTypeId: "",
          serviceId: "",
          quantity: 1,
          unitPrice: "",
        },
      ],
    });
  };

  const removeItem = (index) => {
    if (formData.items.length === 1) return;

    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  };

  const calculateTotal = () => {
    return formData.items.reduce((total, item) => {
      const quantity = Number(item.quantity) || 0;
      const price = Number(item.unitPrice) || 0;
      return total + quantity * price;
    }, 0);
  };

  const handleCreateOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (orderType === "CUSTOMER" && !formData.customerId) {
      setError("Please select a customer.");
      return;
    }

    if (orderType === "VENDOR" && !formData.vendorId) {
      setError("Please select a vendor.");
      return;
    }

    if (!formData.expectedDelivery) {
      setError("Please select an expected delivery date.");
      return;
    }

    for (const item of formData.items) {
      if (
        !item.clothingTypeId ||
        !item.serviceId ||
        !item.quantity ||
        item.quantity < 1 ||
        item.unitPrice === "" ||
        Number(item.unitPrice) < 0
      ) {
        setError("Please complete all clothing item details correctly.");
        return;
      }
    }

    const requestData = {
      customerId:
        orderType === "CUSTOMER"
          ? Number(formData.customerId)
          : null,
      vendorId:
        orderType === "VENDOR"
          ? Number(formData.vendorId)
          : null,
      expectedDelivery: formData.expectedDelivery,
      items: formData.items.map((item) => ({
        clothingTypeId: Number(item.clothingTypeId),
        serviceId: Number(item.serviceId),
        quantity: Number(item.quantity),
        unitPrice: Number(item.unitPrice),
      })),
    };

    try {
      setSaving(true);

      await api.post("/orders", requestData);

      setShowForm(false);
      resetForm();
      await loadInitialData();
    } catch (err) {
      handleApiError(err);
    } finally {
      setSaving(false);
    }
  };

  // Handle order status changes
  const handleStatusChange = async (orderId, status) => {
    setError("");

    // DELIVERED requires payment confirmation
    if (status === "DELIVERED") {
      const order = orders.find((item) => item.id === orderId);

      if (!order) return;

      if (order.paid) {
        setError("Payment is already recorded for this order.");
        return;
      }

      setSelectedOrder(order);
      setPaymentMethod("");
      return;
    }

    // Other statuses use the existing API
    try {
      await api.put(`/orders/${orderId}/status`, {
        orderStatus: status,
      });

      await loadInitialData();
    } catch (err) {
      handleApiError(err);
    }
  };

  // Confirm delivery and record payment together
  const handleConfirmDelivery = async () => {
    if (!paymentMethod) {
      setError("Please select a payment method.");
      return;
    }

    if (!selectedOrder) return;

    try {
      setProcessingPayment(true);
      setError("");

      await api.put(`/orders/${selectedOrder.id}/deliver`, {
        paymentMethod: paymentMethod,
      });

      setSelectedOrder(null);
      setPaymentMethod("");

      await loadInitialData();
    } catch (err) {
      handleApiError(err);
    } finally {
      setProcessingPayment(false);
    }
  };

  const closePaymentPopup = () => {
    if (processingPayment) return;

    setSelectedOrder(null);
    setPaymentMethod("");
    setError("");
  };

  const filteredOrders = orders.filter((order) => {
    const search = searchText.toLowerCase();

    return (
      (order.orderNumber || "").toLowerCase().includes(search) ||
      (order.customerName || "").toLowerCase().includes(search) ||
      (order.vendorName || "").toLowerCase().includes(search) ||
      String(order.id).includes(search)
    );
  });

  const formatDate = (date) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("en-IN", {
      style: "currency",
      currency: "INR",
    });
  };

  return (
    <ShopLayout>
      <main className="order-main">
        <header className="order-header">
          <div>
            <span className="order-breadcrumb">SHOP / MANAGEMENT</span>
            <h1>Order Management</h1>
            <p>Create and manage customer and vendor orders.</p>
          </div>

          <div className="order-header-tag">Shop Account</div>
        </header>

        {error && !showForm && !selectedOrder && (
          <div className="order-error">{error}</div>
        )}

        <section className="order-toolbar">
          <div className="order-search">
            <Search size={19} />
            <input
              type="text"
              placeholder="Search order number, customer or vendor..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
          </div>

          <div className="order-toolbar-actions">
            <button
              className="order-refresh-btn"
              onClick={loadInitialData}
            >
              <RefreshCw size={17} />
              Refresh
            </button>

            <button className="order-add-btn" onClick={openForm}>
              <Plus size={18} />
              Create Order
            </button>
          </div>
        </section>

        <section className="order-stats">
          <div className="order-stat-icon">
            <ShoppingBag size={23} />
          </div>
          <div>
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
          </div>
        </section>

        <section className="order-table-card">
          <div className="order-table-heading">
            <div>
              <h2>Order List</h2>
              <p>View and update your shop orders.</p>
            </div>
          </div>

          {loading ? (
            <div className="order-empty">Loading orders...</div>
          ) : filteredOrders.length === 0 ? (
            <div className="order-empty">No orders found.</div>
          ) : (
            <div className="order-table-wrapper">
              <table className="order-table">
                <thead>
                  <tr>
                    <th>ORDER NUMBER</th>
                    <th>CUSTOMER / VENDOR</th>
                    <th>ORDER DATE</th>
                    <th>DELIVERY DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th>PAYMENT</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-number">
                        {order.orderNumber || `ORD-${order.id}`}
                      </td>

                      <td>
                        <strong>
                          {order.customerName || order.vendorName || "—"}
                        </strong>
                        <small>
                          {order.customerName ? "Customer" : "Vendor"}
                        </small>
                      </td>

                      <td>{formatDate(order.orderDate)}</td>
                      <td>{formatDate(order.expectedDelivery)}</td>

                      <td className="order-amount">
                        {formatAmount(order.totalAmount)}
                      </td>

                      <td>
                        <select
                          className={`order-status-select ${(
                            order.orderStatus || ""
                          ).toLowerCase()}`}
                          value={order.orderStatus}
                          onChange={(e) =>
                            handleStatusChange(order.id, e.target.value)
                          }
                          disabled={
                            order.orderStatus === "DELIVERED" ||
                            order.paid
                          }
                        >
                          <option value="RECEIVED">RECEIVED</option>
                          <option value="PROCESSING">PROCESSING</option>
                          <option value="READY">READY</option>
                          <option value="DELIVERED">DELIVERED</option>
                          <option value="CANCELLED">CANCELLED</option>
                        </select>
                      </td>

                      <td>
                        <span
                          className={
                            order.paid
                              ? "order-payment paid"
                              : "order-payment unpaid"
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
      </main>

      {/* Create Order Popup */}
      {showForm && (
        <div className="order-modal-overlay">
          <div className="order-modal">
            <div className="order-modal-header">
              <div>
                <span>ORDER DETAILS</span>
                <h2>Create New Order</h2>
              </div>

              <button
                className="order-modal-close"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
              >
                <X size={21} />
              </button>
            </div>

            {error && <div className="order-error">{error}</div>}

            <form onSubmit={handleCreateOrder}>
              <div className="order-form-section">
                <h3>1. Select Order Type</h3>

                <div className="order-type-options">
                  <button
                    type="button"
                    className={
                      orderType === "CUSTOMER" ? "selected" : ""
                    }
                    onClick={() => {
                      setOrderType("CUSTOMER");
                      setPartySearch("");
                      setShowPartyForm(false);
                      setFormData({
                        ...formData,
                        customerId: "",
                        vendorId: "",
                      });
                    }}
                  >
                    <Users size={18} />
                    Customer
                  </button>

                  <button
                    type="button"
                    className={
                      orderType === "VENDOR" ? "selected" : ""
                    }
                    onClick={() => {
                      setOrderType("VENDOR");
                      setPartySearch("");
                      setShowPartyForm(false);
                      setFormData({
                        ...formData,
                        customerId: "",
                        vendorId: "",
                      });
                    }}
                  >
                    <Store size={18} />
                    Vendor
                  </button>
                </div>

                <label>{orderType === "CUSTOMER" ? "Search Customer *" : "Search Vendor *"}</label>
                <input
                  type="text"
                  value={partySearch}
                  placeholder={orderType === "CUSTOMER"
                    ? "Enter customer name or mobile number"
                    : "Enter business name, contact person or mobile number"}
                  onChange={(event) => {
                    setPartySearch(event.target.value);
                    setShowPartyForm(false);
                    setFormData((previous) => ({
                      ...previous,
                      customerId: "",
                      vendorId: "",
                    }));
                  }}
                />

                {(orderType === "CUSTOMER" ? filteredCustomers : filteredVendors).length > 0 && normalizedPartySearch && (
                  <div className="party-search-results">
                    {(orderType === "CUSTOMER" ? filteredCustomers : filteredVendors).map((party) => (
                      <button
                        type="button"
                        key={party.id}
                        className={`party-search-result ${(orderType === "CUSTOMER" ? formData.customerId : formData.vendorId) === String(party.id) ? "selected" : ""}`}
                        onClick={() => selectParty(party)}
                      >
                        <span>
                          <strong>{orderType === "CUSTOMER" ? party.customerName : party.businessName}</strong>
                          <small>{orderType === "CUSTOMER" ? party.mobileNumber : `${party.contactPerson} · ${party.mobileNumber}`}</small>
                        </span>
                        <span>Select</span>
                      </button>
                    ))}
                  </div>
                )}

                {((orderType === "CUSTOMER" ? filteredCustomers : filteredVendors).length === 0 || !normalizedPartySearch) && (
                  <div className="party-not-found">
                    {normalizedPartySearch && <span>No matching {orderType === "CUSTOMER" ? "customer" : "vendor"} found.</span>}
                    <button type="button" onClick={openPartyForm}>
                      <Plus size={15} /> Add New {orderType === "CUSTOMER" ? "Customer" : "Vendor"}
                    </button>
                  </div>
                )}

                {(formData.customerId || formData.vendorId) && (
                  <div className="party-selected-note">{orderType === "CUSTOMER" ? "Customer" : "Vendor"} selected successfully.</div>
                )}

                {showPartyForm && (
                  <div className="party-inline-form">
                    <h4>Add New {orderType === "CUSTOMER" ? "Customer" : "Vendor"}</h4>
                    {orderType === "CUSTOMER" ? (
                      <>
                        <label>Customer Name *</label>
                        <input value={partyFormData.customerName} onChange={(e) => setPartyFormData((p) => ({ ...p, customerName: e.target.value }))} placeholder="Enter customer name" />
                      </>
                    ) : (
                      <>
                        <label>Business Name *</label>
                        <input value={partyFormData.businessName} onChange={(e) => setPartyFormData((p) => ({ ...p, businessName: e.target.value }))} placeholder="Enter business name" />
                        <label>Contact Person *</label>
                        <input value={partyFormData.contactPerson} onChange={(e) => setPartyFormData((p) => ({ ...p, contactPerson: e.target.value }))} placeholder="Enter contact person" />
                      </>
                    )}
                    <label>Mobile Number *</label>
                    <input type="tel" maxLength={15} value={partyFormData.mobileNumber} onChange={(e) => setPartyFormData((p) => ({ ...p, mobileNumber: e.target.value.replace(/\D/g, "") }))} placeholder="Enter mobile number" />
                    <label>Address</label>
                    <textarea rows="2" value={partyFormData.address} onChange={(e) => setPartyFormData((p) => ({ ...p, address: e.target.value }))} placeholder="Enter address (optional)" />
                    <div className="party-inline-actions">
                      <button type="button" className="order-cancel-btn" onClick={() => setShowPartyForm(false)} disabled={savingParty}>Cancel</button>
                      <button type="button" onClick={handleCreateParty} disabled={savingParty}>{savingParty ? "Saving..." : "Save & Select"}</button>
                    </div>
                  </div>
                )}

                <label>Expected Delivery Date *</label>
                <input
                  type="date"
                  value={formData.expectedDelivery}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      expectedDelivery: e.target.value,
                    })
                  }
                />
              </div>

              <div className="order-form-section">
                <div className="order-items-heading">
                  <h3>2. Clothing Items</h3>
                  <button
                    type="button"
                    className="order-add-item-btn"
                    onClick={addItem}
                  >
                    <Plus size={15} />
                    Add Item
                  </button>
                </div>

                {formData.items.map((item, index) => (
                  <div className="order-item-card" key={index}>
                    <div className="order-item-top">
                      <strong>Item {index + 1}</strong>

                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="order-remove-item"
                        >
                          <X size={16} />
                        </button>
                      )}
                    </div>

                    <label>Clothing Type *</label>
                    <select
                      value={item.clothingTypeId}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "clothingTypeId",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        {dropdownLoading.clothingTypes
                          ? "Loading clothing types..."
                          : dropdownErrors.clothingTypes
                            ? "Could not load clothing types"
                            : clothingTypes.length === 0
                              ? "No clothing types available"
                              : "Select clothing type"}
                      </option>
                      {clothingTypes.map((type) => (
                        <option key={type.id} value={type.id}>
                          {type.name || type.clothingTypeName || `Clothing type ${type.id}`}
                        </option>
                      ))}
                    </select>
                    {dropdownErrors.clothingTypes && (
                      <small className="order-error">{dropdownErrors.clothingTypes}</small>
                    )}

                    <label>Service *</label>
                    <select
                      value={item.serviceId}
                      onChange={(e) =>
                        handleItemChange(
                          index,
                          "serviceId",
                          e.target.value
                        )
                      }
                    >
                      <option value="">
                        {dropdownLoading.services
                          ? "Loading services..."
                          : dropdownErrors.services
                            ? "Could not load services"
                            : services.length === 0
                              ? "No services available"
                              : "Select service"}
                      </option>
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name || service.serviceName || `Service ${service.id}`}
                        </option>
                      ))}
                    </select>
                    {dropdownErrors.services && (
                      <small className="order-error">{dropdownErrors.services}</small>
                    )}

                    <div className="order-item-grid">
                      <div>
                        <label>Quantity *</label>
                        <input
                          type="number"
                          min="1"
                          value={item.quantity}
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "quantity",
                              e.target.value
                            )
                          }
                        />
                      </div>

                      <div>
                        <label>Price per item (₹) *</label>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={item.unitPrice}
                          placeholder="0.00"
                          onChange={(e) =>
                            handleItemChange(
                              index,
                              "unitPrice",
                              e.target.value
                            )
                          }
                        />
                      </div>
                    </div>

                    <div className="order-line-total">
                      Line Total:{" "}
                      {formatAmount(
                        (Number(item.quantity) || 0) *
                        (Number(item.unitPrice) || 0)
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="order-total-section">
                <span>Grand Total</span>
                <strong>{formatAmount(calculateTotal())}</strong>
              </div>

              <div className="order-modal-actions">
                <button
                  type="button"
                  className="order-cancel-btn"
                  onClick={() => {
                    setShowForm(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>

                <button type="submit" disabled={saving}>
                  {saving ? "Creating..." : "Create Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delivery and Payment Popup */}
      {selectedOrder && (
        <div className="payment-modal-overlay">
          <div className="payment-modal">
            <div className="payment-modal-header">
              <div>
                <span>ORDER COLLECTION</span>
                <h2>Confirm Delivery</h2>
              </div>

              <button
                type="button"
                className="payment-modal-close"
                disabled={processingPayment}
                onClick={closePaymentPopup}
              >
                <X size={21} />
              </button>
            </div>

            <div className="payment-order-details">
              <p>
                Order Number:{" "}
                <strong>
                  {selectedOrder.orderNumber ||
                    `ORD-${selectedOrder.id}`}
                </strong>
              </p>

              <p>
                Customer / Vendor:{" "}
                <strong>
                  {selectedOrder.customerName ||
                    selectedOrder.vendorName ||
                    "—"}
                </strong>
              </p>

              <div className="payment-total">
                <span>Total Amount</span>
                <strong>
                  {formatAmount(selectedOrder.totalAmount)}
                </strong>
              </div>
            </div>

            <div className="payment-method-section">
              <h3>Select Payment Method</h3>

              <div className="payment-method-options">
                {["CASH", "UPI", "CARD"].map((method) => (
                  <button
                    type="button"
                    key={method}
                    className={
                      paymentMethod === method ? "selected" : ""
                    }
                    onClick={() => {
                      setPaymentMethod(method);
                      setError("");
                    }}
                    disabled={processingPayment}
                  >
                    {method}
                  </button>
                ))}
              </div>
            </div>

            {error && <div className="order-error">{error}</div>}

            <div className="payment-modal-actions">
              <button
                type="button"
                className="order-cancel-btn"
                disabled={processingPayment}
                onClick={closePaymentPopup}
              >
                Cancel
              </button>

              <button
                type="button"
                className="payment-confirm-btn"
                disabled={!paymentMethod || processingPayment}
                onClick={handleConfirmDelivery}
              >
                {processingPayment
                  ? "Processing..."
                  : "Confirm Delivery & Payment"}
              </button>
            </div>
          </div>
        </div>
      )}
    </ShopLayout>
  );
}

export default OrderManagement;
