import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SHIPMENT_URL, authHeaders } from '../config/config.js';
import { loginSetup } from '../helpers/auth.js';
import { cotizacionPayload } from '../helpers/utils.js';
import { recommendationChecks } from '../helpers/checks.js';

// ============================================================
// LOAD — Carga del motor de recomendación
// Caso derivado de TC-HU03-06
// Alterna prioridad COST / TIME para variar el cálculo
//
// LÍMITE DE RATE — Open Route Service (plan gratuito):
//   ORS acepta máximo 40 req/min. Cada cotización genera 1 llamada a ORS.
//   Se usa constant-arrival-rate a 15 iteraciones/min (~37% del límite).
// ============================================================

const recomendacionDuration = new Trend('recomendacion_duration');

export const options = {
  scenarios: {
    load_recomendacion: {
      executor: 'constant-arrival-rate',
      rate: 15,
      timeUnit: '1m',
      duration: '2m',
      preAllocatedVUs: 3,
      maxVUs: 5,
    },
  },
  thresholds: {
    recomendacion_duration: ['p(95)<2000'], // ORS plan gratuito introduce latencia variable
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
  },
};

// Login una sola vez; el token se comparte entre todos los VUs
export function setup() {
  return loginSetup();
}

export default function (data) {
  const priority = Math.random() > 0.5 ? 'COST' : 'TIME';
  const start = Date.now();

  const res = http.post(SHIPMENT_URL, cotizacionPayload(priority), {
    headers: authHeaders(data.token),
    tags: { name: 'recomendacion' },
  });

  recomendacionDuration.add(Date.now() - start);

  check(res, {
    ...recommendationChecks('load'),
    'load no 5xx errors': (r) => r.status < 500,
    'load body not empty': (r) => r.body && r.body.length > 0,
    'load response time < 2000ms': (r) => r.timings.duration < 2000,
  });
  sleep(1);
}
