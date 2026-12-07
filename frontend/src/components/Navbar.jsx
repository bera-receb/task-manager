import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { applyDirection } from '../i18n';

export default function Navbar() {

    const { t, i18n } = useTranslation();
    const { user, isAuthenticated, logoutUser } = useAuth();
    const navigate = useNavigate();

    const toggleLanguage = () => {
        const nextLang = i18n.language === 'en' ? 'ar' : 'en';
        i18n.changeLanguage(nextLang);
        localStorage.setItem('Lang', nextLang);
        applyDirection(nextLang);
    };
 const handleLogout =()=>{
    logoutUser();
    navigate('/login');
 };
 
 return(
    <nav className='navbar navbar-expand-lg bg-white border-bottom sticky-top py-3'>
<div className="container">
    <Link className='navbar-brand fw-bold d-flex algin-items-center gap-2 text-primary' to='/'>
    <span className='bg-primary text-white rounded-3 px-2 py-1'>
        <i className='bi bi-kanban-fill'></i>
    </span>
    <span>{t('app-name')}</span>
    </Link>
    <div className="d-flex align-items-center gap-3">
        <button onClick={toggleLanguage}
        className='btn btn-outline-secondary btn-sm rounded-pill px-3 fw-semibold'
        >
<i className='bi bi-translate me-1 ms-1 '></i>
{i18n.language === 'en'? 'العربية':'English'}
        </button>
        {isAuthenticated && (
            <>
            <span className='text-muted small d-none d-md-inline fw-medium'>
                <i className='bi bi-person-circle me-1 ms-1'></i>
                {user?.name}
            </span>
            <button onClick={handleLogout}
            className='btn btn-light text-danger btn-small rounded-pill px-3 fw-semibold'
            >
                <i className='bi bi-box-arrow-right me-1 ms-1'></i>
            </button>
            </>
        )}
    </div>
</div>
    </nav>
 );
}