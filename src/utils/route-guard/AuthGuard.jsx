import PropTypes from 'prop-types';
import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// project import
import { useKeycloak } from '@react-keycloak/web';

// ==============================|| AUTH GUARD ||============================== //

export default function AuthGuard({ children }) {

  const { keycloak } = useKeycloak();
  console.log('check login status......', keycloak.authenticated);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (location.pathname === '/') {
      navigate('/dashboard', { replace: true });
    }
  }, [navigate, location]);

  return children;
}

AuthGuard.propTypes = { children: PropTypes.any };
