import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import Icon from '../icons';

export default function ProductCatalog() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Search & Pagination States
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Debounce search input to avoid hitting the API on every single keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to page 1 on new search query
    }, 400);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch data when page changes or debounced search term updates
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const response = await api.get('v1/products', {
          params: { page: currentPage, search: debouncedSearch, per_page: 12 },
        });

        // v1 API wraps the paginator: { data: { data: [...], meta: {...} }, message }
        const payload = response.data.data;
        setProducts(payload.data);
        setCurrentPage(payload.meta.current_page);
        setTotalPages(Math.max(payload.meta.last_page, 1));
        setError('');
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to load products. Please verify your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [currentPage, debouncedSearch]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' }).format(amount);

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <h1 style={styles.heading}>Product Catalog</h1>

        {/* Search Bar Input Control */}
        <div style={styles.searchContainer}>
          <span style={styles.searchIcon}><Icon name="search" size={17} /></span>
          <input
            type="text"
            placeholder="Search name, description, or category..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input" style={styles.searchInput}
          />
        </div>
      </div>

      {error && <div style={styles.errorAlert}>{error}</div>}

      {loading ? (
        <div style={styles.centerMessage}>Loading inventory items...</div>
      ) : products.length === 0 ? (
        <div style={styles.centerMessage}>No products match your criteria.</div>
      ) : (
        <>
          {/* Products Grid */}
          <div style={styles.grid}>
            {products.map((product) => {
              const attrs = product.attributes;
              return (
                <div key={product.id} style={styles.card}>
                  <div style={styles.imageContainer}>
                    {/* Themed placeholder sits underneath; a real photo covers it */}
                    <span style={styles.noPhoto}>
                      <Icon name="box" size={30} />
                      <small>No photo</small>
                    </span>
                    {attrs.photo && (
                      <img
                        src={attrs.photo}
                        alt={attrs.name}
                        style={styles.image}
                        onError={(e) => { e.target.style.display = 'none'; }}
                      />
                    )}
                  </div>

                  <div style={styles.cardContent}>
                    <span style={styles.brand}>{attrs.categoryName || 'Uncategorized'}</span>
                    <h3 style={styles.productName}>{attrs.name}</h3>

                    <div style={styles.metaRow}>
                      <span style={styles.price}>{formatCurrency(attrs.price)}</span>
                    </div>

                    <div style={styles.footerCode}>Product ID: {product.id}</div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls Footer */}
          <div style={styles.paginationRow}>
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{ ...styles.pageBtn, ...(currentPage === 1 ? styles.disabledBtn : {}) }}
            >
              Previous
            </button>

            <span style={styles.pageIndicator}>
              Page <strong>{currentPage}</strong> of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={{ ...styles.pageBtn, ...(currentPage === totalPages ? styles.disabledBtn : {}) }}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const styles = {
  container: { maxWidth: '1240px', margin: '0 auto', padding: '30px 32px 44px' },
  headerRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '16px' },
  heading: { fontSize: '30px', fontWeight: 800, letterSpacing: '-0.6px', color: 'var(--color-text-dark)', margin: 0 },
  searchContainer: { position: 'relative', display: 'flex', alignItems: 'center', width: '100%', maxWidth: '350px' },
  searchIcon: { position: 'absolute', left: '12px', display: 'flex', color: 'var(--color-text-muted)', pointerEvents: 'none' },
  searchInput: { width: '100%', paddingLeft: '38px' },
  centerMessage: { textAlign: 'center', margin: '60px 0', fontSize: '18px', color: 'var(--color-text-muted)' },
  errorAlert: { padding: '12px', backgroundColor: 'var(--err-bg)', color: 'var(--err-text)', borderRadius: '10px', marginBottom: '20px' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '24px' },
  card: { border: '1px solid var(--color-border)', borderRadius: '16px', overflow: 'hidden', backgroundColor: 'var(--color-bg-card)', display: 'flex', flexDirection: 'column' },
  imageContainer: { position: 'relative', width: '100%', height: '170px', backgroundColor: 'var(--color-bg-subtle)' },
  noPhoto: { position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'var(--color-text-faint)', fontWeight: 600 },
  image: { position: 'relative', width: '100%', height: '100%', objectFit: 'cover' },
  cardContent: { padding: '16px', display: 'flex', flexDirection: 'column', flexGrow: 1 },
  brand: { fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.8px', color: 'var(--color-primary-text)', fontWeight: 'bold', marginBottom: '4px' },
  productName: { fontSize: '17px', margin: '0 0 8px 0', color: 'var(--color-text-dark)', textTransform: 'capitalize' },
  metaRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '12px', borderTop: '1px solid var(--color-border)' },
  price: { fontSize: '20px', fontWeight: '700', color: 'var(--color-success)' },
  footerCode: { fontSize: '11px', color: 'var(--color-text-faint)', marginTop: '12px', fontFamily: 'monospace' },
  paginationRow: { display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '20px', marginTop: '40px', paddingTop: '20px', borderTop: '1px solid var(--color-border)' },
  pageIndicator: { fontSize: '15px', color: 'var(--color-text-muted)' },
  pageBtn: { padding: '8px 16px', border: '1px solid var(--color-border-strong)', borderRadius: '10px', backgroundColor: 'var(--color-bg-card)', color: 'var(--color-text-dark)', cursor: 'pointer', fontWeight: '600', transition: 'background 0.2s' },
  disabledBtn: { color: 'var(--color-text-faint)', backgroundColor: 'var(--color-bg-subtle)', cursor: 'not-allowed', borderColor: 'var(--color-border)' },
};
