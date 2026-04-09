import http from 'k6/http';
import { check, fail } from 'k6';
import { USERS_URL, TEST_USER, JSON_HEADERS } from '../config/config.js';

/**
 * Ejecuta login y retorna el accessToken.
 * Diseñado para usarse en setup() de cada test que requiera auth.
 */
export function login(email, password) {
  const res = http.post(
    `${USERS_URL}/login`,
    JSON.stringify({ email: email || TEST_USER.email, password: password || TEST_USER.password }),
    { headers: JSON_HEADERS }
  );

  if (!check(res, { 'login status 200': (r) => r.status === 200 })) {
    fail(`Login failed: ${res.status} — ${res.body}`);
  }

  return res.json().accessToken;
}

/**
 * Ejecuta login y retorna { token } listo para ser retornado desde setup().
 */
export function loginSetup(email, password) {
  const token = login(email, password);
  return { token };
}
