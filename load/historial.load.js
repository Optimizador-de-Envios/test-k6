import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SHIPMENT_URL, authHeaders } from '../config/config.js';
import { loginSetup } from '../helpers/auth.js';
import { historialChecks } from '../helpers/checks.js';

// ============================================================
// LOAD — Historial de pedidos autenticado
// Caso derivado de TC-HU09-04
// Requiere usuarios semilla con pedidos existentes
// ============================================================

const historialDuration = new Trend('historial_duration');

export const options = {
  scenarios: {
    load_historial: {
      executor: 'constant-vus',
      vus: 10,
      duration: '30s',
    },
  },
  thresholds: {
    historial_duration: ['p(95)<800'],
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
  },
};

export function setup() {
  return loginSetup();
}

export default function (data) {
  const start = Date.now();
  const res = http.get(`${SHIPMENT_URL}/mis-pedidos`, {
    headers: authHeaders(data.token),
    tags: { name: 'historial' },
  });

  historialDuration.add(Date.now() - start);

  check(res, {
    ...historialChecks('historial'),
    'historial response time < 1200ms': (r) => r.timings.duration < 1200,
  });
  sleep(1);
}
