import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { USERS_URL, TEST_USER, JSON_HEADERS } from '../config/config.js';

// ============================================================
// LOAD — Login usuario controlado
// Caso derivado de TC-HU08-07
// ============================================================

const loginDuration = new Trend('login_duration');

export const options = {
  scenarios: {
    load_login: {
      executor: 'constant-vus',
      vus: 10,
      duration: '30s',
    },
  },
  thresholds: {
    login_duration: ['p(95)<1000'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
  },
};

export default function () {
  const start = Date.now();
  const res = http.post(
    `${USERS_URL}/login`,
    JSON.stringify({ email: TEST_USER.email, password: TEST_USER.password }),
    { headers: JSON_HEADERS, tags: { name: 'login' } }
  );

  loginDuration.add(Date.now() - start);

  check(res, {
    'login status 200': (r) => r.status === 200,
    'login accessToken present': (r) => {
      try { return r.json().accessToken.length > 0; }
      catch (_) { return false; }
    },
    'login tokenType is Bearer': (r) => {
      try { return r.json().tokenType === 'Bearer'; }
      catch (_) { return false; }
    },
    'login expiresIn is number': (r) => {
      try { return typeof r.json().expiresIn === 'number'; }
      catch (_) { return false; }
    },
    'login user has id, name, email': (r) => {
      try {
        const u = r.json().user;
        return u && u.id !== undefined && u.name !== undefined && u.email !== undefined;
      } catch (_) { return false; }
    },
    'login response time < 1000ms': (r) => r.timings.duration < 1000,
  });
  sleep(1);
}
