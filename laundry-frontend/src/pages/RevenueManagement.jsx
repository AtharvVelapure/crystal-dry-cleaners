
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import {
  IndianRupee,
  Wallet,
  CreditCard,
  Smartphone,
  Users,
  Store,
  RefreshCw,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

import ShopLayout from "./ShopLayout";
import "./RevenueManagement.css";

const API_URL = "https://shardai-drycleaners.onrender.com/api";

function RevenueManagement() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");

  const today = new Date();
  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const [period, setPeriod] = useState("monthly");
  const [startDate, setStartDate] = useState(
    toDateString(new Date(today.getFullYear(), today.getMonth(), 1))
  );
  const [endDate, setEndDate] = useState(toDateString(today));

  const [revenueData, setRevenueData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const api = axios.create({
    baseURL: API_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });

  const formatAmount = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

  const applyPeriod = (selectedPeriod) => {
    const now = new Date();
    let start = new Date(now);
    let end = new Date(now);

    if (selectedPeriod === "daily") {
      // Today
    } else if (selectedPeriod === "weekly") {
      const day = now.getDay();
      const difference = day === 0 ? 6 : day - 1;
      start.setDate(now.getDate() - difference);
    } else if (selectedPeriod === "monthly") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
    } else if (selectedPeriod === "yearly") {
      start = new Date(now.getFullYear(), 0, 1);
    }

    setPeriod(selectedPeriod);
    setStartDate(toDateString(start));
    setEndDate(toDateString(end));
  };

  const loadRevenue = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint =
        role === "ADMIN" ? "/admin/dashboard" : "/shop/revenue";

      const response = await api.get(endpoint, {
        params: { startDate, endDate },
      });

      setRevenueData(response.data);
    } catch (err) {
      console.error("Revenue loading error:", err);

      if (err.response?.status === 401 || err.response?.status === 403) {
        setError(
          "Access denied or your session has expired. Please log in again."
        );
      } else {
        setError(
          err.response?.data?.message ||
            "Unable to load revenue. Please try again."
        );
      }

      setRevenueData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!token || !["ADMIN", "SHOP"].includes(role)) {
      navigate("/login", { replace: true });
      return;
    }

    if (!startDate || !endDate || endDate < startDate) {
      setError("Please select a valid date range.");
      setLoading(false);
      return;
    }

    loadRevenue();
  }, [token, role, startDate, endDate]);

  const summary = revenueData?.summary || {};
  const paymentMethods = revenueData?.paymentMethodRevenue || [];

  const methodValues = [
    {
      name: "Cash",
      value: Number(summary.cashRevenue || 0),
      icon: Wallet,
      className: "cash",
    },
    {
      name: "UPI",
      value: Number(summary.upiRevenue || 0),
      icon: Smartphone,
      className: "upi",
    },
    {
      name: "Card",
      value: Number(summary.cardRevenue || 0),
      icon: CreditCard,
      className: "card",
    },
  ];

  const maxMethodRevenue = Math.max(
    ...methodValues.map((item) => item.value),
    1
  );

  const content = (
    <main className="revenue-main">
      <header className="revenue-header">
        <div>
          <p className="revenue-breadcrumb">
            {role === "ADMIN" ? "ADMIN" : "SHOP"} / REVENUE
          </p>
          <h1>Revenue Overview</h1>
          <p className="revenue-subtitle">
            Track payments and revenue performance for the selected period.
          </p>
        </div>

        <button
          className="revenue-refresh"
          onClick={loadRevenue}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </header>

      <section className="revenue-filters">
        <div className="revenue-period-buttons">
          {["daily", "weekly", "monthly", "yearly", "custom"].map((item) => (
            <button
              key={item}
              className={period === item ? "active" : ""}
              onClick={() => {
                if (item === "custom") {
                  setPeriod("custom");
                } else {
                  applyPeriod(item);
                }
              }}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className="revenue-date-inputs">
          <label>
            From
            <input
              type="date"
              value={startDate}
              max={endDate}
              onChange={(e) => {
                setPeriod("custom");
                setStartDate(e.target.value);
              }}
            />
          </label>

          <label>
            To
            <input
              type="date"
              value={endDate}
              min={startDate}
              max={toDateString(today)}
              onChange={(e) => {
                setPeriod("custom");
                setEndDate(e.target.value);
              }}
            />
          </label>
        </div>
      </section>

      {error && (
        <div className="revenue-alert">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {loading ? (
        <div className="revenue-loading">Loading revenue...</div>
      ) : revenueData ? (
        <>
          <section className="revenue-summary-grid">
            <div className="revenue-card total">
              <div className="revenue-card-icon">
                <IndianRupee size={22} />
              </div>
              <span>Total Revenue</span>
              <h2>{formatAmount(summary.totalRevenue)}</h2>
              <small>Payments received</small>
            </div>

            <div className="revenue-card">
              <div className="revenue-card-icon">
                <TrendingUp size={22} />
              </div>
              <span>Total Transactions</span>
              <h2>{Number(summary.paidOrders || 0)}</h2>
              <small>Successfully paid orders</small>
            </div>

            <div className="revenue-card">
              <div className="revenue-card-icon">
                <Users size={22} />
              </div>
              <span>Customer Revenue</span>
              <h2>{formatAmount(summary.customerRevenue)}</h2>
              <small>Revenue from customers</small>
            </div>

            <div className="revenue-card">
              <div className="revenue-card-icon">
                <Store size={22} />
              </div>
              <span>Vendor Revenue</span>
              <h2>{formatAmount(summary.vendorRevenue)}</h2>
              <small>Revenue from vendors</small>
            </div>
          </section>

          <section className="revenue-method-section">
            <div className="revenue-section-heading">
              <div>
                <h2>Payment Method Breakdown</h2>
                <p>Revenue received through each payment method.</p>
              </div>
            </div>

            <div className="revenue-method-grid">
              {methodValues.map((method) => {
                const Icon = method.icon;
                const percentage =
                  (method.value / maxMethodRevenue) * 100;

                return (
                  <div className="revenue-method-card" key={method.name}>
                    <div className="revenue-method-top">
                      <div className={`revenue-method-icon ${method.className}`}>
                        <Icon size={20} />
                      </div>
                      <span>{method.name}</span>
                    </div>

                    <h3>{formatAmount(method.value)}</h3>

                    <div className="revenue-progress">
                      <div
                        className={`revenue-progress-fill ${method.className}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="revenue-transactions-section">
            <div>
              <h2>Payment Summary</h2>
              <p>Transaction count and revenue by payment method.</p>
            </div>

            {paymentMethods.length === 0 ? (
              <div className="revenue-empty">
                No payment transactions found for this period.
              </div>
            ) : (
              <div className="revenue-table-wrapper">
                <table className="revenue-table">
                  <thead>
                    <tr>
                      <th>Payment Method</th>
                      <th>Total Transactions</th>
                      <th>Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paymentMethods.map((item) => (
                      <tr key={item.paymentMethod}>
                        <td>{item.paymentMethod}</td>
                        <td>{item.totalTransactions}</td>
                        <td className="revenue-table-amount">
                          {formatAmount(item.totalRevenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {role === "ADMIN" && Array.isArray(revenueData.shopRevenue) && (
            <section className="revenue-transactions-section">
              <div>
                <h2>Shop-wise Revenue</h2>
                <p>Revenue performance across all shops.</p>
              </div>

              <div className="revenue-table-wrapper">
                <table className="revenue-table">
                  <thead>
                    <tr>
                      <th>Shop</th>
                      <th>Total Orders</th>
                      <th>Paid Orders</th>
                      <th>Total Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {revenueData.shopRevenue.map((shop) => (
                      <tr key={shop.shopId}>
                        <td>{shop.shopName}</td>
                        <td>{shop.totalOrders}</td>
                        <td>{shop.paidOrders}</td>
                        <td className="revenue-table-amount">
                          {formatAmount(shop.totalRevenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      ) : (
        !error && (
          <div className="revenue-empty">
            No revenue data available for this period.
          </div>
        )
      )}
    </main>
  );

  return role === "SHOP" ? (
    <ShopLayout>{content}</ShopLayout>
  ) : (
    content
  );
}

export default RevenueManagement;
