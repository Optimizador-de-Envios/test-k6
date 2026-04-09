import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SHIPMENT_URL, JSON_HEADERS } from '../config/config.js';
import { cotizacionPayload } from '../helpers/utils.js';
import { recommendationChecks } from '../helpers/checks.js';

// ============================================================
// SMOKE — Cotizar y recomendar envío
// Caso derivado de TC-HU01-10
// Nota: POST /api/v1/pedido NO requiere token actualmente (hallazgo funcional)
// ============================================================

const cotizacionDuration = new Trend('cotizacion_duration');

export const options = {
  scenarios: {
    smoke_cotizacion: {
      executor: 'constant-vus',
      vus: 1,          // 1 VU en smoke → ~30 req/min, dentro del límite de ORS (40/min)
      duration: '10s',
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
    cotizacion_duration: ['p(95)<2500'], // ORS plan gratuito: latencia observada p95 ~2076ms
  },
};

export default function () {
  const start = Date.now();
  const res = http.post(SHIPMENT_URL, cotizacionPayload('COST'), {
    headers: JSON_HEADERS,
    tags: { name: 'cotizacion_smoke' },
  });

  cotizacionDuration.add(Date.now() - start);

  check(res, {
    ...recommendationChecks('smoke'),
    'smoke response time < 2500ms': (r) => r.timings.duration < 2500,
  });
  sleep(1);
}
