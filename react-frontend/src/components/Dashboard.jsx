import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/axios";
import { useProfile } from "../api/ProfileContext";
import { useTheme } from "../api/ThemeContext";
import Icon from "./icons";
import AreaChart from "./charts/AreaChart";
import DonutChart from "./charts/DonutChart";
import BarList from "./charts/BarList";
import Sparkline from "./charts/Sparkline";
import Queries from "./Queries";
import { formatPeso, formatCompactPeso, formatNumber, seriesColors, singleColor } from "./charts/chartUtils";
import "./Dashboard.css";

// Greeting text plus a matching time-of-day icon
function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return { text: "Good morning", icon: "sunrise" };
    if (hour < 18) return { text: "Good afternoon", icon: "sun" };
    return { text: "Good evening", icon: "moon" };
}

const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });

function Dashboard() {
    const { profile } = useProfile();
    const { theme } = useTheme();
    const CHART_COLOR = singleColor(theme);
    const [stats, setStats] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get("v1/products/stats")
            .then((response) => setStats(response.data.data))
            .catch((err) => setError(err.message));
    }, []);

    const firstName = profile.name ? profile.name.split(" ")[0] : "";
    const hello = greeting();

    const header = (
        <header className="dash-header">
            <div>
                <span className="dash-date"><Icon name="calendar" size={14} />{today}</span>
                <h1>
                    <span className="dash-greet-icon"><Icon name={hello.icon} size={20} /></span>
                    {hello.text}, {firstName}
                </h1>
                <p>Here is how your catalog and orders are doing.</p>
            </div>
            <div className="dash-header-actions">
                <Link to="/product" className="btn btn-ghost"><Icon name="grid" size={16} />Browse catalog</Link>
                <Link to="/product/create" className="btn btn-primary"><Icon name="plus" size={16} />Add product</Link>
            </div>
        </header>
    );

    if (error || !stats) {
        return (
            <div className="dashboard">
                {header}
                <p className={"dash-message" + (error ? " dash-error" : "")}>
                    {error ? "Could not load stats: " + error : "Loading stats..."}
                </p>
            </div>
        );
    }

    const months = stats.sales_by_month;
    const yearSales = months.reduce((sum, m) => sum + m.sales, 0);
    const yearOrders = months.reduce((sum, m) => sum + m.orders, 0);
    const bestMonth = months.reduce((best, m) => (m.sales > best.sales ? m : best), months[0]);

    const cards = [
        { icon: "box", tone: "1", label: "Total products", value: formatNumber(stats.total_products), sub: "across " + stats.total_categories + " categories" },
        { icon: "cart", tone: "2", label: "Orders", value: formatNumber(stats.total_orders), sub: formatNumber(stats.total_units_ordered) + " units ordered" },
        { icon: "tag", tone: "3", label: "Catalog value", value: formatPeso(stats.catalog_value, 0), sub: "avg " + formatPeso(stats.total_products ? stats.catalog_value / stats.total_products : 0) + " per item" },
    ];

    return (
        <div className="dashboard">
            {header}

            <section className="dash-kpis">
                <div className="kpi-hero">
                    <div className="kpi-hero-top">
                        <span className="kpi-hero-label"><Icon name="peso" size={16} />Total sales value</span>
                        <span className="kpi-hero-chip"><Icon name="trend" size={14} />Best month: {bestMonth.label}</span>
                    </div>
                    <span className="kpi-hero-value">{formatPeso(stats.sales_value, 0)}</span>
                    <span className="kpi-hero-sub">
                        avg {formatPeso(stats.total_orders ? stats.sales_value / stats.total_orders : 0)} per order
                    </span>
                    <Sparkline values={months.map((m) => m.sales)} />
                </div>

                {cards.map((card) => (
                    <div className="kpi-card" key={card.label}>
                        <span className={"kpi-icon tone-" + card.tone}><Icon name={card.icon} size={18} /></span>
                        <span className="kpi-label">{card.label}</span>
                        <span className="kpi-value">{card.value}</span>
                        <span className="kpi-sub">{card.sub}</span>
                    </div>
                ))}
            </section>

            <section className="dash-grid dash-grid-wide">
                <div className="dash-panel">
                    <div className="dash-panel-head">
                        <div>
                            <h3>Monthly sales</h3>
                            <p>Sales value per month, last 12 months</p>
                        </div>
                        <div className="dash-panel-figure">
                            <strong>{formatPeso(yearSales, 0)}</strong>
                            <span>{formatNumber(yearOrders)} orders</span>
                        </div>
                    </div>
                    <AreaChart
                        data={months}
                        valueKey="sales"
                        color={CHART_COLOR}
                        height={320}
                        formatAxis={formatCompactPeso}
                        ariaLabel="Monthly sales line chart. Use left and right arrow keys to read each month."
                        renderTooltip={(m) => (
                            <>
                                <span className="tt-title">{m.label} {m.month.slice(0, 4)}</span>
                                <span className="tt-row"><span className="tt-key" style={{ background: CHART_COLOR }} />Sales <strong>{formatPeso(m.sales)}</strong></span>
                                <span className="tt-row tt-muted">Orders <strong>{m.orders}</strong></span>
                            </>
                        )}
                    />
                    <table className="sr-only">
                        <caption>Monthly sales</caption>
                        <thead><tr><th>Month</th><th>Orders</th><th>Sales</th></tr></thead>
                        <tbody>
                            {months.map((m) => (
                                <tr key={m.month}><td>{m.month}</td><td>{m.orders}</td><td>{formatPeso(m.sales)}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="dash-panel">
                    <div className="dash-panel-head">
                        <div>
                            <h3>Products by category</h3>
                            <p>Share of the catalog</p>
                        </div>
                    </div>
                    <DonutChart
                        centerLabel="Products"
                        colors={seriesColors(theme)}
                        items={stats.categories.map((c) => ({ name: c.name, value: c.products }))}
                    />
                </div>
            </section>

            <section className="dash-grid">
                <div className="dash-panel">
                    <div className="dash-panel-head">
                        <div>
                            <h3>Sales by category</h3>
                            <p>Total value of ordered items</p>
                        </div>
                    </div>
                    <BarList
                        color={CHART_COLOR}
                        formatValue={(v) => formatPeso(v, 0)}
                        items={stats.categories.map((c) => ({
                            name: c.name,
                            value: c.sales,
                            detail: (
                                <>
                                    <span className="tt-title">{c.name}</span>
                                    <span className="tt-row">Sales <strong>{formatPeso(c.sales)}</strong></span>
                                    <span className="tt-row tt-muted">Units ordered <strong>{formatNumber(c.units)}</strong></span>
                                </>
                            ),
                        }))}
                    />
                </div>

                <div className="dash-panel">
                    <div className="dash-panel-head">
                        <div>
                            <h3>Recently added</h3>
                            <p>Latest products in the catalog</p>
                        </div>
                        <Link to="/product" className="dash-link">View all <Icon name="arrow" size={14} /></Link>
                    </div>
                    <ul className="recent-list">
                        {stats.recent_products.map((product) => (
                            <li key={product.id}>
                                <span className="recent-thumb">
                                    {product.attributes.photo
                                        ? <img src={product.attributes.photo} alt="" />
                                        : product.attributes.name.charAt(0).toUpperCase()}
                                </span>
                                <div className="recent-info">
                                    <strong>{product.attributes.name}</strong>
                                    <span>#{product.id} · {product.attributes.categoryName}</span>
                                </div>
                                <span className="recent-price">{formatPeso(product.attributes.price)}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <Queries />
        </div>
    );
}

export default Dashboard;
