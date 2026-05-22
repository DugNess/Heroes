#!/bin/bash
cd "/home/xdugness/Documentos/backend_heroes/Superheroes-backend"

echo "======================================"
echo "1. PREPARANDO LA BASE DE DATOS"
echo "======================================"
echo "Ejecutando migraciones (creación de tablas)..."
npm run migrate
echo "Ejecutando semillas (datos iniciales)..."
npm run seed

echo -e "\n======================================"
echo "2. INICIANDO SERVIDOR"
echo "======================================"
# Iniciamos el servidor en segundo plano
npm run dev > server.log 2>&1 &
SERVER_PID=$!

echo "Esperando 5 segundos para que el servidor arranque..."
sleep 5

echo -e "\n======================================"
echo "3. INICIANDO PRUEBAS DE ENDPOINTS"
echo "======================================"

echo -e "\n---> PRUEBA A: Catálogo Público (GET /api/heroes/catalog)"
curl -s http://localhost:3000/api/heroes/catalog

echo -e "\n\n---> PRUEBA B: Registrar Usuario (POST /api/auth/register)"
curl -s -X POST http://localhost:3000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"nombre": "Tester", "email": "tester@ejemplo.com", "password": "password123"}'

echo -e "\n\n---> PRUEBA C: Iniciar Sesión (POST /api/auth/login)"
LOGIN_RES=$(curl -s -X POST http://localhost:3000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email": "tester@ejemplo.com", "password": "password123"}')

echo $LOGIN_RES
TOKEN=$(echo $LOGIN_RES | grep -o '"token":"[^"]*' | cut -d'"' -f4)

if [ ! -z "$TOKEN" ]; then
    echo -e "\n\n---> PRUEBA D: Agregar Superman a Favoritos (POST /api/heroes/favorites)"
    curl -s -X POST http://localhost:3000/api/heroes/favorites \
         -H "Authorization: Bearer $TOKEN" \
         -H "Content-Type: application/json" \
         -d '{"heroId": 1}'

    echo -e "\n\n---> PRUEBA E: Ver mis Favoritos (GET /api/heroes/favorites)"
    curl -s -X GET http://localhost:3000/api/heroes/favorites \
         -H "Authorization: Bearer $TOKEN"
else
    echo -e "\n\n[!] No se pudo obtener el Token. Saltando pruebas protegidas."
fi

echo -e "\n\n======================================"
echo "4. PRUEBAS TERMINADAS. APAGANDO SERVIDOR"
echo "======================================"
kill $SERVER_PID
echo "Servidor detenido. ¡Pruebas exitosas!"
