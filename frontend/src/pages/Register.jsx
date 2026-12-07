import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { t } = useTranslation();
  const { loginUser } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await api.post('/auth/register', formData);
      loginUser(res.data.user, res.data.token);
      navigate('/');
    } catch (err) {
      const code = err.response?.data?.errorCode || 'SERVER_ERROR';
      setError(t(`errors.${code}`, t('errors.SERVER_ERROR')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center align-items-center" style={{ minHeight: '75vh' }}>
        <div className="col-md-5 col-lg-4">
          <div className="card card-modern p-4 p-md-5 bg-white">
            <div className="text-center mb-4">
              <div className="d-inline-flex align-items-center justify-content-center bg-primary bg-opacity-10 text-primary rounded-circle mb-3" style={{ width: 56, height: 56 }}>
                <i className="bi bi-person-plus fs-3"></i>
              </div>
              <h3 className="fw-bold mb-1">{t('register')}</h3>
              <p className="text-muted small">{t('tagline')}</p>
            </div>

            {error && (
              <div className="alert alert-danger py-2 small rounded-3" role="alert">
                <i className="bi bi-exclamation-circle me-2 ms-2"></i>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label className="form-label small fw-semibold">{t('name')}</label>
                <input
                  type="text"
                  className="form-control form-control-lg fs-6 rounded-3"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">{t('email')}</label>
                <input
                  type="email"
                  className="form-control form-control-lg fs-6 rounded-3"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold">{t('password')}</label>
                <input
                  type="password"
                  className="form-control form-control-lg fs-6 rounded-3"
                  minLength={6}
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-gradient w-100 py-2 rounded-3">
                {loading ? <span className="spinner-border spinner-border-sm"></span> : t('register')}
              </button>
            </form>

            <div className="text-center mt-4 small text-muted">
              {t('have_account')}{' '}
              <Link to="/login" className="text-primary fw-semibold text-decoration-none">
                {t('login')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}