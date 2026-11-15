import { useEffect, useState } from "react";
import "./Dashboard.css";

const API_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:8000/api/v1";

function formatNumber(value, decimals = 0) {
    return Number(value).toLocaleString(undefined, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
}

function Dashboard() {
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetch(`${API_URL}/products/stats`, { headers: { Accept: "application/json" } })
            .then((response) => {
                if (!response.ok) {
                    throw new Error(`Request failed (${response.status})`);
                }
                return response.json();
            })
            .then((json) => setStats(json.data))
            .catch((err) => setError(err.message));
    }, []);

    if (error) {
        return <p className="dashboard-message">Could not load stats: {error}</p>;
    }

    if (!stats) {
        return <p className="dashboard-message">Loading...</p>;
    }

    const cards = [
        { label: "Total Products", value: formatNumber(stats.total_products) },
        { label: "Categories", value: formatNumber(stats.total_categories) },
        { label: "Orders", value: formatNumber(stats.total_orders) },
        { label: "Units Ordered", value: formatNumber(stats.total_units_ordered) },
        { label: "Catalog Value", value: formatNumber(stats.catalog_value, 2) },
        { label: "Sales Value", value: formatNumber(stats.sales_value, 2) },
    ];

    return (
        <div className="dashboard">
            <h2>Product Dashboard</h2>

            <div className="dashboard-cards">
                {cards.map((card) => (
                    <div className="dashboard-card" key={card.label}>
                        <span className="dashboard-card-label">{card.label}</span>
                        <span className="dashboard-card-value">{card.value}</span>
                    </div>
                ))}
            </div>

            <h3>Recent Products</h3>
            <table className="dashboard-table">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Category ID</th>
                        <th>Price</th>
                    </tr>
                </thead>
                <tbody>
                    {stats.recent_products.map((product) => (
                        <tr key={product.id}>
                            <td>{product.id}</td>
                            <td>{product.attributes.name}</td>
                            <td>{product.relationships.category.data.id}</td>
                            <td>{formatNumber(product.attributes.price, 2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Dashboard;
