/**
 * Genera un token de idempotencia único (UUID v4) para confirmaciones.
 * Debe originarse en el cliente/test — no viene del backend.
 */
export function generateConfirmationToken() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

/**
 * Retorna el payload de cotización con prioridad configurable.
 */
export function cotizacionPayload(priority) {
  return JSON.stringify({
    order: {
      origin: { name: 'Tunja, BY, Colombia', lat: 5.53528, lng: -73.36778 },
      destination: { name: 'Bogota, DC, Colombia', lat: 4.635456, lng: -74.08768 },
      weight: 10,
      weightUnit: 'KILOGRAMS',
      priority: priority || 'COST',
    },
  });
}

/**
 * Retorna el payload de confirmación de pedido.
 * selectedOption debe venir de una cotización previa (el backend lo valida).
 */
export function confirmacionPayload(confirmationToken, selectedOption) {
  return JSON.stringify({
    confirmationToken: confirmationToken || '',
    order: {
      origin: { name: 'Tunja, BY, Colombia', lat: 5.53528, lng: -73.36778 },
      destination: { name: 'Bogota, DC, Colombia', lat: 4.635456, lng: -74.08768 },
      weight: 10,
      weightUnit: 'KILOGRAMS',
      priority: 'COST',
    },
    selectedOption: selectedOption || {
      providerName: 'Local',
      cost: 30386.59,
      currency: 'COP',
      estimatedDays: 1,
    },
  });
}
