/**
 * Checks reutilizables para los contratos del Optimizador de Envíos.
 * Se usan con Object.assign o spread dentro de check().
 */

// Valida la estructura de una recomendación de envío
export function recommendationChecks(prefix) {
  return {
    [`${prefix} status 200`]: (r) => r.status === 200,
    [`${prefix} recommendation present`]: (r) => {
      try { return r.json().recommendation !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} recommendation.providerName`]: (r) => {
      try { return r.json().recommendation.providerName !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} recommendation.cost`]: (r) => {
      try { return r.json().recommendation.cost !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} recommendation.currency`]: (r) => {
      try { return r.json().recommendation.currency !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} recommendation.estimatedDays`]: (r) => {
      try { return r.json().recommendation.estimatedDays !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} alternatives is array`]: (r) => {
      try { return Array.isArray(r.json().alternatives); }
      catch (_) { return false; }
    },
  };
}

// Valida campos mínimos de un pedido confirmado
export function confirmacionChecks(prefix) {
  return {
    [`${prefix} status 201`]: (r) => r.status === 201,
    [`${prefix} id present`]: (r) => {
      try { return String(r.json().id).length > 0; }
      catch (_) { return false; }
    },
    [`${prefix} confirmationToken present`]: (r) => {
      try { return r.json().confirmationToken !== undefined; }
      catch (_) { return false; }
    },
    [`${prefix} selectedOption valid`]: (r) => {
      try {
        const so = r.json().selectedOption;
        return so && so.providerName !== undefined && so.cost !== undefined
          && so.currency !== undefined && so.estimatedDays !== undefined;
      } catch (_) { return false; }
    },
    [`${prefix} createdAt present`]: (r) => {
      try { return r.json().createdAt !== undefined; }
      catch (_) { return false; }
    },
  };
}

// Valida estructura de un array de pedidos (historial)
export function historialChecks(prefix) {
  return {
    [`${prefix} status 200`]: (r) => r.status === 200,
    [`${prefix} response is array`]: (r) => {
      try { return Array.isArray(r.json()); }
      catch (_) { return false; }
    },
    [`${prefix} pedidos have required fields`]: (r) => {
      try {
        const pedidos = r.json();
        if (!Array.isArray(pedidos) || pedidos.length === 0) return true;
        const p = pedidos[0];
        return p.id !== undefined && p.origin !== undefined
          && p.destination !== undefined && p.weight !== undefined
          && p.weightUnit !== undefined && p.priority !== undefined
          && p.selectedOption !== undefined && p.createdAt !== undefined;
      } catch (_) { return false; }
    },
  };
}
