import React, { useEffect, useState } from "react";
import "./Product.css";

const Product = () => {
  const [products, setProducts] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [rules, setRules] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_URL = "https://backend-cpix.onrender.com";

  // Fetch all products on load
  useEffect(() => {
    fetch(`${API_URL}/products`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setFiltered(data);
      })
      .catch(() => setError("Failed to load products"));
  }, [API_URL]);

  // Handle Evaluate Segment
  const handleEvaluate = async () => {
    if (!rules.trim()) {
      setFiltered(products);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_URL}/segments/evaluate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rule: rules.replace(/\n/g, " AND ") }),
      });
      const data = await response.json();
      if (data.results) setFiltered(data.results);
      else setError("Invalid rule format");
    } catch (err) {
      setError("Failed to evaluate rule");
    }
    setLoading(false);
  };

  return (
    <div className="product-container">
      <h1 className="product-title">WooCommerce Products</h1>

      <div className="segment-editor">
        <h2>Segment Editor</h2>
        <p>Enter one condition per line </p>
        <textarea
          className="segment-textarea"
          value={rules}
          onChange={(e) => setRules(e.target.value)}
          placeholder="price > 1000\nstock_status = instock\non_sale = true"
        />
        <button className="segment-button" onClick={handleEvaluate} disabled={loading}>
          {loading ? "Evaluating..." : "Evaluate Segment"}
        </button>
        {error && <p className="segment-error">{error}</p>}
      </div>

      <div className="product-grid">
        {filtered.length > 0 ? (
          filtered.map((p) => (
            <div key={p.id} className="product-card">
              <h3>{p.title}</h3>
              <p><strong>Price:</strong> ₹{p.price}</p>
              <p><strong>Status:</strong> {p.stock_status}</p>
              <p><strong>Stock:</strong> {p.stock_quantity ?? "N/A"}</p>
              <p><strong>Category:</strong> {p.category ?? "—"}</p>
              <p><strong>Tags:</strong> {p.tags?.join(", ") || "—"}</p>
              <p className={p.on_sale ? "on-sale" : "not-sale"}>
                {p.on_sale ? "On Sale 🔥" : "Regular Price"}
              </p>
            </div>
          ))
        ) : (
          <p className="no-products">No products found</p>
        )}
      </div>
    </div>
  );
};

export default Product;
