// URLs de los servicios
export const SHIPMENT_URL = __ENV.URL1 || 'http://localhost:8080/api/v1/pedido';
export const USERS_URL = __ENV.URL2 || 'http://localhost:8081/api/users';

// Credenciales de test (usuarios semilla)
export const TEST_USER = {
  email: __ENV.TEST_USER_EMAIL || 'qa.usuario@example.com',
  password: __ENV.TEST_USER_PASSWORD || 'Password123',
};

export const TEST_USER_B = {
  email: __ENV.TEST_USER_EMAIL_B || 'qa.usuariob@example.com',
  password: __ENV.TEST_USER_PASSWORD_B || 'Password123',
};

// Headers reutilizables
export const JSON_HEADERS = { 'Content-Type': 'application/json' };

export function authHeaders(token) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}
