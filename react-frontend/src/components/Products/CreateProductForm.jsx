import React, { useState, useEffect } from 'react';
import api from '../../api/axios';
import { getErrorMessage } from '../../api/AuthContext';

const emptyForm = { category_id: '', name: '', description: '', price: '' };

export default function CreateProductForm() {
  const [formData, setFormData] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [isDragActive, setIsDragActive] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    api.get('v1/categories')
      .then((response) => setCategories(response.data))
      .catch(() => setMessage({ text: 'Could not load categories.', isError: true }));
  }, []);

  const handleInputChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const selectPhoto = (file) => {
    if (!file) return;
    setPhoto(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleDrag = (e) => {
    e.preventDefault();
    setIsDragActive(e.type === 'dragenter' || e.type === 'dragover');
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      selectPhoto(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ text: '', isError: false });

    const data = new FormData();
    Object.keys(formData).forEach((key) => data.append(key, formData[key]));
    if (photo) data.append('photo', photo);

    try {
      const response = await api.post('v1/products', data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setMessage({ text: response.data.message, isError: false });
      setFormData(emptyForm);
      setPhoto(null);
      setPreview('');
    } catch (error) {
      setMessage({ text: getErrorMessage(error, 'Something went wrong.'), isError: true });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={{ marginTop: 0, fontSize: '24px', fontWeight: 800 }}>Add Product</h2>
        {message.text && (
          <p style={message.isError ? styles.error : styles.success}>{message.text}</p>
        )}
        <form onSubmit={handleSubmit} style={styles.form}>
          <select name="category_id" value={formData.category_id} onChange={handleInputChange} required className="input">
            <option value="">Select a category</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
          <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleInputChange} required className="input" />
          <textarea name="description" placeholder="Description" maxLength={255} value={formData.description} onChange={handleInputChange} className="input" />
          <input type="number" step="0.01" min="0" name="price" placeholder="Price" value={formData.price} onChange={handleInputChange} required className="input" />

          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            style={{ ...styles.dropZone, background: isDragActive ? 'var(--color-primary-soft)' : 'var(--color-bg-subtle)', borderColor: isDragActive ? 'var(--color-primary)' : 'var(--color-border-strong)' }}
          >
            <p style={{ marginTop: 0 }}>Drag &amp; drop a product picture here, or choose a file.</p>
            <input type="file" accept="image/*" onChange={(e) => selectPhoto(e.target.files[0])} />
            {preview && <img src={preview} alt="Preview" style={styles.preview} />}
          </div>

          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? 'Uploading...' : 'Upload Product'}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: { maxWidth: '600px', margin: '0 auto', padding: '30px 32px 44px' },
  card: { backgroundColor: 'var(--color-bg-card)', border: '1px solid var(--color-border)', borderRadius: '16px', padding: '28px' },
  form: { display: 'flex', flexDirection: 'column', gap: '12px' },
  dropZone: { border: '2px dashed', borderRadius: '12px', padding: '22px', textAlign: 'center', color: 'var(--color-text-muted)' },
  preview: { display: 'block', maxWidth: '120px', margin: '12px auto 0', borderRadius: '6px' },
  button: { padding: '12px', background: 'var(--color-primary)', color: 'var(--color-on-primary)', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '700', fontSize: '15px' },
  success: { backgroundColor: 'var(--ok-bg)', color: 'var(--ok-text)', padding: '12px', borderRadius: '10px' },
  error: { backgroundColor: 'var(--err-bg)', color: 'var(--err-text)', padding: '12px', borderRadius: '10px' },
};
