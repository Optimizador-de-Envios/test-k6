import http from 'k6/http';
import { check, sleep } from 'k6';
import { Trend } from 'k6/metrics';
import { SHIPMENT_URL, authHeaders } from '../config/config.js';
import { loginSetup } from '../helpers/auth.js';
import { cotizacionPayload, confirmacionPayload, generateConfirmationToken } from '../helpers/utils.js';
import { confirmacionChecks } from '../helpers/checks.js';

// ============================================================
// LOAD — Confirmar pedido autenticado
// Caso derivado de TC-HU05-05
//
// Flujo por iteración:
//   1. Generar confirmationToken único en el cliente (idempotencia)
//   2. Cotizar para obtener selectedOption real (el backend la valida)
//   3. Confirmar pedido (POST /api/v1/pedido/confirmar) con JWT + token + opción real
//
// NOTA sobre contrato:
//   confirmationToken: UUID client-side — no proviene del backend.
//   selectedOption: debe coincidir con la cotización previa del mismo VU.
//
// LÍMITE DE RATE — Open Route Service (plan gratuito):
//   ORS acepta máximo 40 req/min. Cada iteración genera 1 llamada a ORS
//   (vía cotizar). Se usa constant-arrival-rate a 15 iteraciones/min para
//   mantener un margen amplio (~37% del límite) y absorber throttling
//   residual si el plan acumuló deuda de rate en sesiones anteriores.
// ============================================================

const confirmacionDuration = new Trend('confirmacion_duration');

export const options = {
  scenarios: {
    load_confirmacion: {
      executor: 'constant-arrival-rate',
      rate: 15,           // 15 iteraciones/min → 15 llamadas/min a ORS (límite: 40)
      timeUnit: '1m',
      duration: '2m',
      preAllocatedVUs: 3,
      maxVUs: 5,
    },
  },
  thresholds: {
    confirmacion_duration: ['p(95)<2000'], // ORS plan gratuito introduce latencia variable
    http_req_failed: ['rate<0.01'],
    checks: ['rate>0.95'],
  },
};

// Login una sola vez; el token se comparte entre todos los VUs
export function setup() {
  return loginSetup();
}

export default function (data) {
  const headers = authHeaders(data.token);

  // Generar token de idempotencia único por iteración (responsabilidad del cliente)
  const confirmationToken = generateConfirmationToken();

  // Paso 1: Cotizar para obtener las opciones reales (el backend las valida en confirmar)
  const cotizarRes = http.post(SHIPMENT_URL, cotizacionPayload('COST'), {
    headers,
    tags: { name: 'confirmacion_cotizar' },
  });

  let selectedOption = null;
  try {
    selectedOption = cotizarRes.json().recommendation;
  } catch (_) {
    // Si falla la cotización, selectedOption queda null y confirmacionPayload usa fallback
  }

  const start = Date.now();

  // Paso 2: Confirmar con la opción real obtenida de la cotización
  const res = http.post(
    `${SHIPMENT_URL}/confirmar`,
    confirmacionPayload(confirmationToken, selectedOption),
    { headers, tags: { name: 'confirmacion' } }
  );

  confirmacionDuration.add(Date.now() - start);

  check(res, {
    ...confirmacionChecks('confirmacion'),
    'confirmacion response time < 1500ms': (r) => r.timings.duration < 1500,
  });
  sleep(1);
}
