import React, { useEffect, useState, useMemo } from "react";
import axios from "axios";
import "./App.css";

const api = axios.create({ baseURL: "http://localhost:8000" });

function App() {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ id: "", name: "", description: "", price: "", quantity: "" });
  const [editId, setEditId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState("");
  const [sortField, setSortField] = useState("id");
  const [sortDirection, setSortDirection] = useState("asc");

  useEffect(() => {
    if (message) { const t = setTimeout(() => setMessage(""), 4000); return () => clearTimeout(t); }
  }, [message]);

  useEffect(() => {
    if (error) { const t = setTimeout(() => setError(""), 5000); return () => clearTimeout(t); }
  }, [error]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get("/products/");
      setProducts(res.data);
      setError("");
    } catch {
      setError("Could not load products from the server.");
    }
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, []);

  const metrics = useMemo(() => {
    let totalUnits = 0, totalValue = 0, lowStock = 0;
    products.forEach(p => {
      const qty = Number(p.quantity) || 0;
      totalUnits += qty;
      totalValue += qty * (Number(p.price) || 0);
      if (qty < 25) lowStock++;
    });
    return { count: products.length, totalUnits, totalValue, lowStock };
  }, [products]);

  const handleSort = (field) => {
    if (sortField === field) setSortDirection(d => d === "asc" ? "desc" : "asc");
    else { setSortField(field); setSortDirection("asc"); }
  };

  const filtered = useMemo(() => {
    let list = [...products];
    const q = filter.trim().toLowerCase();
    if (q) list = list.filter(p =>
      String(p.id).includes(q) || p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    );
    return list.sort((a, b) => {
      let av = a[sortField], bv = b[sortField];
      if (["id", "price", "quantity"].includes(sortField)) { av = Number(av); bv = Number(bv); }
      else { av = String(av || "").toLowerCase(); bv = String(bv || "").toLowerCase(); }
      return av < bv ? (sortDirection === "asc" ? -1 : 1) : av > bv ? (sortDirection === "asc" ? 1 : -1) : 0;
    });
  }, [products, filter, sortField, sortDirection]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });
  const resetForm = () => { setForm({ id: "", name: "", description: "", price: "", quantity: "" }); setEditId(null); };

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true); setMessage(""); setError("");
    const payload = { id: Number(form.id), name: form.name.trim(), description: form.description.trim(), price: parseFloat(form.price), quantity: parseInt(form.quantity, 10) };
    try {
      if (editId !== null) {
        await api.put(`/products/${editId}`, payload);
        setMessage("Product updated.");
      } else {
        await api.post("/products/", payload);
        setMessage("Product added.");
      }
      resetForm(); fetchProducts();
    } catch (err) {
      setError(err.response?.data?.detail || "Operation failed.");
    }
    setLoading(false);
  };

  const handleEdit = p => { setForm({ id: p.id, name: p.name, description: p.description, price: p.price, quantity: p.quantity }); setEditId(p.id); setMessage(""); setError(""); };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete "${name}"?`)) return;
    setLoading(true); setMessage(""); setError("");
    try { await api.delete(`/products/${id}`); setMessage("Product deleted."); fetchProducts(); }
    catch { setError("Delete failed."); }
    setLoading(false);
  };

  const fmt = n => Number(n || 0).toFixed(2);

  return (
    <div className="app-bg">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
              <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
              <line x1="12" y1="22.08" x2="12" y2="12"/>
            </svg>
          </div>
          <h1>Product Manager</h1>
          <span className="brand-tag">ACE Project</span>
        </div>
        <div className="nav-blocks">
          <div className="nav-block c1"></div>
          <div className="nav-block c2"></div>
          <div className="nav-block c3"></div>
          <div className="nav-block c4"></div>
          <div className="nav-block c5"></div>
          <div className="nav-block c6"></div>
          <div className="nav-block c7"></div>
          <div className="nav-block c8"></div>
        </div>
        <div className="top-actions">
          <button className="btn-refresh" onClick={fetchProducts} disabled={loading}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/>
              <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
            </svg>
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>
      </header>

      <div className="container">

        {/* Metric Cards */}
        <div className="metrics-row">
          <div className="metric-card blue">
            <div className="metric-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
              </svg>
            </div>
            <div className="metric-info">
              <span className="label">Products</span>
              <span className="val">{metrics.count}</span>
            </div>
          </div>

          <div className="metric-card teal">
            <div className="metric-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <div className="metric-info">
              <span className="label">Total Units</span>
              <span className="val">{metrics.totalUnits}</span>
            </div>
          </div>

          <div className="metric-card green">
            <div className="metric-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
              </svg>
            </div>
            <div className="metric-info">
              <span className="label">Total Value</span>
              <span className="val">${metrics.totalValue.toFixed(2)}</span>
            </div>
          </div>

          <div className="metric-card orange">
            <div className="metric-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div className="metric-info">
              <span className="label">Low Stock</span>
              <span className="val">{metrics.lowStock}</span>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="control-bar">
          <div className="search-box">
            <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input type="text" className="search-input" placeholder="Search by ID, name or description..." value={filter} onChange={e => setFilter(e.target.value)} />
            {filter && <button className="search-clear" onClick={() => setFilter("")}>✕</button>}
          </div>
        </div>

        <div className="content-grid">
          {/* Left: Form + Stats */}
          <div className="sidebar-column">

            {/* Form */}
            <div className="card">
              <div className="card-title">
                <h2>{editId ? `Editing Product #${editId}` : "Add Product"}</h2>
              </div>
              <div className="card-body">
              <form onSubmit={handleSubmit} className="product-form">
                <div className="form-group">
                  <label>ID</label>
                  <input type="number" name="id" className="input-field" placeholder="e.g. 5" value={form.id} onChange={handleChange} required disabled={editId !== null} />
                </div>
                <div className="form-group">
                  <label>Name</label>
                  <input type="text" name="name" className="input-field" placeholder="Product name" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <input type="text" name="description" className="input-field" placeholder="Short description" value={form.description} onChange={handleChange} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label>Price ($)</label>
                    <input type="number" name="price" className="input-field" placeholder="0.00" value={form.price} onChange={handleChange} required step="0.01" />
                  </div>
                  <div className="form-group">
                    <label>Quantity</label>
                    <input type="number" name="quantity" className="input-field" placeholder="0" value={form.quantity} onChange={handleChange} required />
                  </div>
                </div>
                <div className="form-actions">
                  <button className="btn btn-primary" type="submit" disabled={loading}>
                    {editId ? "Update" : "Add Product"}
                  </button>
                  {editId && (
                    <button className="btn btn-secondary" type="button" onClick={resetForm}>Cancel</button>
                  )}
                </div>
              </form>

              {message && (
                <div className="alert-toast success">✓ {message}</div>
              )}
              {error && (
                <div className="alert-toast error">✕ {error}</div>
              )}
              </div>
            </div>

            {/* Quick Stats */}
            <div className="stats-panel">
              <div className="stats-panel-header">
                <h2>Quick Stats</h2>
              </div>
              <div className="stats-row">
                <div className="stats-item">
                  <span className="s-label"><span className="s-dot" style={{ background: "#5c6bc0" }}></span>Total Products</span>
                  <span className="s-val">{metrics.count}</span>
                </div>
                <div className="stats-item">
                  <span className="s-label"><span className="s-dot" style={{ background: "#26a69a" }}></span>Total Units in Stock</span>
                  <span className="s-val">{metrics.totalUnits}</span>
                </div>
                <div className="stats-item">
                  <span className="s-label"><span className="s-dot" style={{ background: "#43a047" }}></span>Inventory Value</span>
                  <span className="s-val">${metrics.totalValue.toFixed(2)}</span>
                </div>
                <div className="stats-item">
                  <span className="s-label"><span className="s-dot" style={{ background: "#ef6c00" }}></span>Low Stock Items (&lt;25)</span>
                  <span className="s-val">{metrics.lowStock}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Table */}
          <div className="card">
            <div className="card-title">
              <h2>All Products ({filtered.length})</h2>
            </div>

            {loading && products.length === 0 ? (
              <div className="loading-state">Loading products...</div>
            ) : (
              <div className="table-wrapper">
                <table className="product-table">
                  <thead>
                    <tr>
                      <th onClick={() => handleSort("id")}>ID {sortField === "id" && <span className="sort-arrow">{sortDirection === "asc" ? "↑" : "↓"}</span>}</th>
                      <th onClick={() => handleSort("name")}>Name {sortField === "name" && <span className="sort-arrow">{sortDirection === "asc" ? "↑" : "↓"}</span>}</th>
                      <th>Description</th>
                      <th onClick={() => handleSort("price")}>Price {sortField === "price" && <span className="sort-arrow">{sortDirection === "asc" ? "↑" : "↓"}</span>}</th>
                      <th onClick={() => handleSort("quantity")}>Stock {sortField === "quantity" && <span className="sort-arrow">{sortDirection === "asc" ? "↑" : "↓"}</span>}</th>
                      <th style={{ textAlign: "right" }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(p => {
                      const qty = Number(p.quantity) || 0;
                      const statusClass = qty === 0 ? "out-of-stock" : qty < 25 ? "low-stock" : "in-stock";
                      const statusLabel = qty === 0 ? "Out of Stock" : qty < 25 ? `${qty} — Low` : qty;

                      return (
                        <tr key={p.id}>
                          <td className="td-id">#{p.id}</td>
                          <td className="td-name">{p.name}</td>
                          <td className="td-desc" title={p.description}>{p.description}</td>
                          <td className="td-price">${fmt(p.price)}</td>
                          <td><span className={`stock-badge ${statusClass}`}>{statusLabel}</span></td>
                          <td>
                            <div className="table-actions">
                              <button className="btn-action edit" onClick={() => handleEdit(p)}>Edit</button>
                              <button className="btn-action delete" onClick={() => handleDelete(p.id, p.name)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={6}>
                          <div className="empty-state">No products found.</div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
