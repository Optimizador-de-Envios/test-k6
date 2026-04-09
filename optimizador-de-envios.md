Tests de Performance y Carga — Optimizador de Envíos

URL1: http://localhost:8080/api/v1/pedido
URL2: http://localhost:8081/api/users
API Docs: README de servicios

<!-- 
  Archivo de definición de casos de test para el agente K6 Standalone.
  
  Nota para este proyecto:
  - Se usan dos servicios en el mismo documento: shipment-service y user-service.
  - Para evitar ambigüedad, las API URL de cada caso se dejan referenciadas con URL1 y URL2.
  - Hallazgo funcional: POST /api/v1/pedido actualmente no requiere token, aunque según PRD debería requerir autenticación.
-->


Caso 1

título: POST Login usuario controlado
API URL: URL2/login
Request Method: POST
Request Body:
{
“email”: “qa.usuario@example.com”,
“password”: “Password123”
}
Response Code: 200
Response JSON:
	•	accessToken: string JWT no vacío
	•	tokenType: “Bearer”
	•	expiresIn: number
	•	user: objeto con id, name, email
Headers:
	•	Content-Type: application/json
Test Type: LOAD
Status: NOT_IMPLEMENTED
Notas: Caso derivado de TC-HU08-07. Usuarios de prueba precreados por seed. Alternar entre usuarios válidos si el script lo soporta. Umbral esperado: p95 < 1000 ms, http_req_failed < 1%, checks > 95%.

Caso 2

título: POST Cotizar y recomendar envío smoke
API URL: URL1
Request Method: POST
Request Body:
{
“order”: {
“origin”: {
“name”: “Tunja, BY, Colombia”,
“lat”: 5.53528,
“lng”: -73.36778
},
“destination”: {
“name”: “Bogota, DC, Colombia”,
“lat”: 4.635456,
“lng”: -74.08768
},
“weight”: 10,
“weightUnit”: “KILOGRAMS”,
“priority”: “COST”
}
}
Response Code: 200
Response JSON:
	•	recommendation: objeto con providerName, cost, currency, estimatedDays
	•	alternatives: array de opciones alternativas
Headers:
	•	Content-Type: application/json
Test Type: SMOKE
Status: NOT_IMPLEMENTED
Notas: Caso derivado de TC-HU01-10. Actualmente este endpoint responde sin token. Validar estabilidad básica, estructura de recommendation y alternatives, y presencia de campos providerName, cost, currency y estimatedDays. Umbral esperado: http_req_failed < 1%, checks > 95%.

Caso 3

título: POST Carga del motor de recomendación
API URL: URL1
Request Method: POST
Request Body:
{
“order”: {
“origin”: {
“name”: “Tunja, BY, Colombia”,
“lat”: 5.53528,
“lng”: -73.36778
},
“destination”: {
“name”: “Bogota, DC, Colombia”,
“lat”: 4.635456,
“lng”: -74.08768
},
“weight”: 10,
“weightUnit”: “KILOGRAMS”,
“priority”: “COST”
}
}
Response Code: 200
Response JSON:
	•	recommendation: objeto válido con providerName, cost, currency, estimatedDays
	•	alternatives: array consistente
Headers:
	•	Content-Type: application/json
Test Type: LOAD
Status: NOT_IMPLEMENTED
Notas: Caso derivado de TC-HU03-06. Ejecutar carga concurrente sobre el cálculo de recomendación. Si el agente lo soporta, alternar payloads con prioridad COST y TIME. Validar que no haya respuestas vacías, malformadas ni errores 5xx sostenidos. Umbral esperado: p95 < 1200 ms, http_req_failed < 1%, checks > 95%.

Caso 4

título: POST Confirmar pedido autenticado con flujo dependiente
API URL: URL1/confirmar
Request Method: POST
Request Body:
{
“confirmationToken”: “{{confirmationToken}}”,
“order”: {
“origin”: {
“name”: “Tunja, BY, Colombia”,
“lat”: 5.53528,
“lng”: -73.36778
},
“destination”: {
“name”: “Bogota, DC, Colombia”,
“lat”: 4.635456,
“lng”: -74.08768
},
“weight”: 10,
“weightUnit”: “KILOGRAMS”,
“priority”: “COST”
},
“selectedOption”: {
“providerName”: “Local”,
“cost”: 30386.59,
“currency”: “COP”,
“estimatedDays”: 1
}
}
Response Code: 201
Response JSON:
	•	id: string no vacío
	•	confirmationToken: string
	•	selectedOption: objeto con providerName, cost, currency, estimatedDays
	•	createdAt: string fecha/hora
Headers:
	•	Content-Type: application/json
	•	Authorization: Bearer {token}
Auth: Requiere JWT obtenido desde URL2/login
Test Type: LOAD
Status: NOT_IMPLEMENTED
Notas: Caso derivado de TC-HU05-05. Idealmente ejecutar login y cotización previa para obtener un confirmationToken real. Si el agente no soporta dependencia entre casos, usar seed o fixture controlado. Validar presencia de id, confirmationToken, selectedOption y createdAt. Umbral esperado: p95 < 1500 ms, http_req_failed < 1%, checks > 95%.

Caso 5

título: GET Historial de pedidos autenticado con dataset semilla
API URL: URL1/mis-pedidos
Request Method: GET
Response Code: 200
Response JSON:
	•	array de pedidos
	•	cada pedido debe contener al menos: id, origin, destination, weight, weightUnit, priority, selectedOption, createdAt
Headers:
	•	Content-Type: application/json
	•	Authorization: Bearer {token}
Auth: Requiere JWT obtenido desde URL2/login
Test Type: LOAD
Status: NOT_IMPLEMENTED
Notas: Caso derivado de TC-HU09-04. Requiere usuarios semilla con pedidos existentes o preparación previa del dataset. Validar que la respuesta sea un array y que cada elemento tenga la estructura mínima esperada. Umbral esperado: p95 < 800 ms, http_req_failed < 1%, checks > 95%.

⸻

Notas adicionales

Variables de entorno requeridas:
	•	URL1: http://localhost:8080/api/v1/pedido
	•	URL2: http://localhost:8081/api/users
	•	API_TOKEN: Token JWT para autenticación en shipment-service
	•	TEST_USER_EMAIL: qa.usuario@example.com
	•	TEST_USER_PASSWORD: Password123
	•	TEST_USER_EMAIL_B: qa.usuariob@example.com
	•	TEST_USER_PASSWORD_B: Password123
	•	DEBUG: para activar logs detallados (default: false)

Thresholds esperados:
	•	Login controlado: p95 < 1000ms, http_req_failed < 1%, checks > 95%
	•	Recomendación smoke: http_req_failed < 1%, checks > 95%
	•	Recomendación load: p95 < 1200ms, http_req_failed < 1%, checks > 95%
	•	Confirmación load: p95 < 1500ms, http_req_failed < 1%, checks > 95%
	•	Historial load: p95 < 800ms, http_req_failed < 1%, checks > 95%

Grupos funcionales detectados:
	•	User Service: login
	•	Shipment Service: cotización/recomendación, confirmación, historial

Flujo de dependencias:
	1.	Login en user-service → obtener JWT
	2.	Smoke de cotización/recomendación
	3.	Load de recomendación
	4.	Confirmación autenticada usando token y, de ser posible, confirmationToken obtenido desde cotización previa
	5.	Historial autenticado sobre usuarios con pedidos existentes

Hallazgo funcional a reportar:
	•	POST /api/v1/pedido actualmente no requiere autenticación, aunque según PRD se esperaba protegido.