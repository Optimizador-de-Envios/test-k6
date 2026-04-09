# Optimizador de Envíos — K6 Performance Tests

**QA Engineer:** [Nahuel Lemes](https://github.com/nahulemesF)  
**Proyecto:** Optimizador de Envíos


## Requisitos

- [K6](https://grafana.com/docs/k6/latest/) instalado (`brew install k6`)
- shipment-service corriendo en `localhost:8080`
- user-service corriendo en `localhost:8081`
- Usuario semilla `qa.usuario@example.com` / `Password123`

## Ejecución

### Tests individuales

```bash
# Smoke — cotización
k6 run smoke/cotizacion.smoke.js

# Load — login
k6 run load/login.load.js

# Load — recomendación
k6 run load/recomendacion.load.js

# Load — confirmación (incluye flujo: login → cotizar → confirmar)
k6 run load/confirmacion.load.js

# Load — historial
k6 run load/historial.load.js
```

### Suite completa (smoke + load en orden)

```bash
for f in smoke/*.smoke.js load/*.load.js; do
  echo "▶ $f"
  k6 run --out json=results/$(basename $f .js).json "$f"
done
```

### Con variables de entorno

```bash
k6 run load/login.load.js \
  -e URL2=http://staging:8081/api/users \
  -e TEST_USER_EMAIL=otro@test.com \
  -e TEST_USER_PASSWORD=OtraClave123
```

### Con salida JSON

```bash
k6 run load/recomendacion.load.js -o json=results/recomendacion.json
```

### Modificar VUs/duración en línea

```bash
k6 run load/login.load.js --vus 20 --duration 60s
```

## Variables de entorno

| Variable | Default | Descripción |
|----------|---------|-------------|
| `URL1` | `http://localhost:8080/api/v1/pedido` | Base URL de shipment-service |
| `URL2` | `http://localhost:8081/api/users` | Base URL de user-service |
| `TEST_USER_EMAIL` | `qa.usuario@example.com` | Email del usuario de prueba |
| `TEST_USER_PASSWORD` | `Password123` | Password del usuario de prueba |
| `TEST_USER_EMAIL_B` | `qa.usuariob@example.com` | Email de usuario alternativo |
| `TEST_USER_PASSWORD_B` | `Password123` | Password de usuario alternativo |

## Reporte de bugs y hallazgos

Ver [BUG_REPORT.md](docs/BUG_REPORT.md) para resultados detallados, análisis de errores y hallazgos funcionales.