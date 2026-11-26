import { useEffect, useState } from "react";
import api from "../api/axios";
import { useTheme } from "../api/ThemeContext";
import Icon from "./icons";
import BarList from "./charts/BarList";
import ColumnChart from "./charts/ColumnChart";
import DonutChart from "./charts/DonutChart";
import { formatPeso, formatNumber, seriesColors, singleColor } from "./charts/chartUtils";
import "./Queries.css";

const capitalize = (s) => String(s).replace(/\b\w/g, (c) => c.toUpperCase());

// Count prices into ₱50-wide ranges (₱0–50, ₱50–100, … ₱450–500)
function priceHistogram(prices, binSize = 50, top = 500) {
    const bins = Array.from({ length: Math.ceil(top / binSize) }, (_, i) => ({ from: i * binSize, count: 0 }));
    prices.forEach((price) => {
        const i = Math.min(Math.floor(price / binSize), bins.length - 1);
        bins[i].count += 1;
    });
    return bins.map((b) => ({
        label: "₱" + b.from,
        value: b.count,
        detail: (
            <>
                <span className="tt-title">₱{b.from}–₱{b.from + binSize}</span>
                <span className="tt-row">Products <strong>{formatNumber(b.count)}</strong></span>
            </>
        ),
    }));
}

function QueryCard({ letter, title, note, children, wide }) {
    return (
        <article className={"query-card" + (wide ? " query-card-wide" : "")}>
            <header className="query-card-head">
                <span className="query-letter">{letter}</span>
                <h3>{title}</h3>
            </header>
            <div className="query-chart">{children}</div>
            {note && <p className="query-note">{note}</p>}
        </article>
    );
}

function Queries() {
    const { theme } = useTheme();
    const color = singleColor(theme);
    const [data, setData] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        api.get("v1/products/queries")
            .then((response) => setData(response.data.data))
            .catch((err) => setError(err.message));
    }, []);

    const header = (
        <div className="query-intro">
            <h2><Icon name="chart" size={18} />Activity 5 · Eloquent query results</h2>
            <p>All 15 queries on the products table, each shown as a chart.</p>
        </div>
    );

    if (error || !data) {
        return (
            <section className="query-block">
                {header}
                <p className={"dash-message" + (error ? " dash-error" : "")}>
                    {error ? "Could not run the queries: " + error : "Running 15 queries on 2,000 products… this takes a few seconds."}
                </p>
            </section>
        );
    }

    // Look-up of every product (id → price/category), from the products_with_category query
    const byId = {};
    data.products_with_category.forEach((p) => { byId[p.id] = p; });

    const pesoDetail = (title, value, extra) => (
        <>
            <span className="tt-title">{title}</span>
            <span className="tt-row">Price <strong>{formatPeso(value)}</strong></span>
            {extra && <span className="tt-row tt-muted">{extra}</span>}
        </>
    );

    // ---- A. Querying tables ----
    const allPricesHistogram = priceHistogram(data.name_and_price.map((p) => Number(p.price)));

    const categoryCounts = {};
    data.products_with_category.forEach((p) => {
        const name = p.category ? p.category.name : "Uncategorized";
        categoryCounts[name] = (categoryCounts[name] || 0) + 1;
    });

    const cheapestTen = data.products_ordered_by_price.slice(0, 10).map((p) => ({
        name: capitalize(p.name),
        value: Number(byId[p.id] ? byId[p.id].price : 0),
        detail: pesoDetail(capitalize(p.name), byId[p.id] ? byId[p.id].price : 0, "Product #" + p.id),
    }));

    const firstFive = data.first_five_products.map((p) => ({
        name: capitalize(p.name),
        value: Number(p.price),
        detail: pesoDetail(capitalize(p.name), p.price, "Product #" + p.id),
    }));

    // ---- B. Filtering ----
    const matched = data.price_greater_than_or_equal.length;
    const total = data.products_with_category.length;
    const matchedPct = total ? Math.round((matched / total) * 1000) / 10 : 0;
    const electronicsHistogram = priceHistogram(data.electronics.map((p) => Number(p.price)));

    // ---- D. Grouping (rows come back as strings from SQL aggregates) ----
    const groupRows = (rows, key, label) => rows.map((r) => ({
        name: r.name,
        value: Number(r[key]),
        detail: (
            <>
                <span className="tt-title">{r.name}</span>
                <span className="tt-row">{label} <strong>{formatPeso(Number(r[key]))}</strong></span>
            </>
        ),
    }));

    const peso0 = (v) => formatPeso(v, 0);

    return (
        <section className="query-block">
            {header}

            {/* ===================== A ===================== */}
            <h2 className="query-section">A. Querying tables</h2>
            <div className="query-grid">
                <QueryCard
                    letter="A1"
                    title="Name and price of every product"
                    note={formatNumber(data.name_and_price.length) + " rows, grouped into ₱50 price ranges."}
                >
                    <ColumnChart items={allPricesHistogram} color={color} ariaLabel="Products per price range" />
                </QueryCard>

                <QueryCard
                    letter="A2"
                    title="Products with their category"
                    note="Each product loaded with its category, counted per category."
                >
                    <DonutChart
                        centerLabel="Products"
                        colors={seriesColors(theme)}
                        items={Object.entries(categoryCounts).map(([name, value]) => ({ name, value }))}
                    />
                </QueryCard>

                <QueryCard
                    letter="A3"
                    title="Ordered by price (ascending)"
                    note="The first 10 rows of the sorted result: the 10 cheapest products."
                >
                    <BarList items={cheapestTen} color={color} formatValue={(v) => formatPeso(v)} sort={false} labelWidth={150} dense />
                </QueryCard>

                <QueryCard
                    letter="A4"
                    title="First 5 rows"
                    note="The first five products in the table and their prices."
                >
                    <BarList items={firstFive} color={color} formatValue={(v) => formatPeso(v)} sort={false} labelWidth={150} />
                </QueryCard>
            </div>

            {/* ===================== B ===================== */}
            <h2 className="query-section">B. Filtering data</h2>
            <div className="query-grid">
                <QueryCard
                    letter="B1"
                    title="Price greater than or equal to ₱3"
                    note={matched === total ? "Every product matches: the cheapest is " + formatPeso(Number(data.lowest_price)) + "." : null}
                >
                    <div className="meter">
                        <div className="meter-figure">
                            <strong>{formatNumber(matched)}</strong>
                            <span>of {formatNumber(total)} products · {matchedPct}%</span>
                        </div>
                        <div className="meter-track" role="img" aria-label={`${matched} of ${total} products match`}>
                            <div className="meter-fill" style={{ width: matchedPct + "%", background: color }} />
                        </div>
                        <div className="meter-legend">
                            <span><i style={{ background: color }} />Matches ({formatNumber(matched)})</span>
                            <span><i className="meter-rest" />Below ₱3 ({formatNumber(total - matched)})</span>
                        </div>
                    </div>
                </QueryCard>

                <QueryCard
                    letter="B2"
                    title="Products in the Electronics category"
                    note={formatNumber(data.electronics.length) + " Electronics products, grouped into ₱50 price ranges."}
                >
                    {data.electronics.length ? (
                        <ColumnChart items={electronicsHistogram} color={color} ariaLabel="Electronics products per price range" />
                    ) : (
                        <p className="dash-message">No products in an "Electronics" category.</p>
                    )}
                </QueryCard>
            </div>

            {/* ===================== C ===================== */}
            <h2 className="query-section">C. Aggregating data</h2>
            <div className="query-grid">
                <QueryCard
                    letter="C1–C4"
                    title="Sum, average, maximum and minimum price"
                    note="The total is a different scale, so it stays a number; the other three share one chart."
                    wide
                >
                    <div className="agg-layout">
                        <div className="agg-tiles">
                            <div className="agg-tile"><span>Total (sum)</span><strong>{formatPeso(Number(data.total_price))}</strong></div>
                            <div className="agg-tile"><span>Average</span><strong>{formatPeso(Number(data.average_price))}</strong></div>
                            <div className="agg-tile"><span>Highest (max)</span><strong>{formatPeso(Number(data.highest_price))}</strong></div>
                            <div className="agg-tile"><span>Lowest (min)</span><strong>{formatPeso(Number(data.lowest_price))}</strong></div>
                        </div>
                        <div className="agg-chart">
                            <BarList
                                color={color}
                                sort={false}
                                formatValue={(v) => formatPeso(v)}
                                items={[
                                    { name: "Lowest", value: Number(data.lowest_price) },
                                    { name: "Average", value: Number(data.average_price) },
                                    { name: "Highest", value: Number(data.highest_price) },
                                ]}
                            />
                        </div>
                    </div>
                </QueryCard>
            </div>

            {/* ===================== D ===================== */}
            <h2 className="query-section">D. Grouping, filtering and sorting</h2>
            <div className="query-grid">
                <QueryCard letter="D1" title="Total price per category">
                    <BarList items={groupRows(data.total_price_per_category, "total_price", "Total")} color={color} formatValue={peso0} />
                </QueryCard>

                <QueryCard letter="D2" title="Average price per category">
                    <BarList items={groupRows(data.average_price_per_category, "avg_price", "Average")} color={color} formatValue={(v) => formatPeso(v)} sort={false} />
                </QueryCard>

                <QueryCard letter="D3" title="Lowest price per category">
                    <BarList items={groupRows(data.lowest_price_per_category, "min_price", "Lowest")} color={color} formatValue={(v) => formatPeso(v)} sort={false} />
                </QueryCard>

                <QueryCard
                    letter="D4"
                    title="Average price per category, sorted ascending"
                    note="Bars keep the sorted order: cheapest category on top."
                >
                    <BarList items={groupRows(data.average_price_sorted, "avg_price", "Average")} color={color} formatValue={(v) => formatPeso(v)} sort={false} />
                </QueryCard>

                <QueryCard letter="D5" title="Average price: Electronics vs Books">
                    {data.electronics_and_books.length ? (
                        <BarList items={groupRows(data.electronics_and_books, "avg_price", "Average")} color={color} formatValue={(v) => formatPeso(v)} sort={false} />
                    ) : (
                        <p className="dash-message">No "Electronics" or "Books" categories found.</p>
                    )}
                </QueryCard>
            </div>
        </section>
    );
}

export default Queries;
