Navega hasta tu carpeta (cd C:\Users\alvin\OneDrive\Escritorio\aa\Superheroes-backend).
# INSTRUCCIONES PARA PROBAR EL BACKEND (SUPERHEROES API)

A continuación tienes la guía paso a paso para probar los endpoints de tu aplicación utilizando Postman (u otra herramienta como Insomnia o cURL).

---

## PASO 1: Arrancar el Servidor Local
Antes de hacer cualquier prueba en Postman, asegúrate de que el backend esté encendido:
1. Abre una terminal en la carpeta `Superheroes-backend`.
2. Escribe el comando:
   ```bash
   npm run dev
   ```
3. Debes ver en consola: `PostgreSQL Connected successfully` y `Server started on port 3000`.

---

## PASO 2: Probar el Catálogo Público (No requiere sesión)

- **Método:** `GET`
- **URL:** `http://localhost:3000/api/heroes/catalog`
- **Acción en Postman:** Pega la URL, selecciona el método GET y haz clic en "Send".
- **Comportamiento esperado:** Te devolverá una lista en JSON con los 6 superhéroes base que cargamos en las semillas.

---

## PASO 3: Probar el Registro de Usuarios

Para probar rutas protegidas (como los favoritos), primero debemos crear un usuario.

- **Método:** `POST`
- **URL:** `http://localhost:3000/api/auth/register`
- **Body de Postman:**
  - Ve a la pestaña **Body**, selecciona **raw** y luego cambia "Text" a **JSON**.
  - Pega el siguiente código:
    ```json
    {
      "nombre": "Prueba Usuario",
      "email": "miusuario@test.com",
      "password": "miPassword123"
    }
    ```
- **Acción:** Clic en "Send". Debería arrojar "Usuario registrado con éxito".

---

## PASO 4: Iniciar Sesión (Login) y Obtener el Token

Para acceder a las rutas restringidas, necesitas identificarte (logearte).

- **Método:** `POST`
- **URL:** `http://localhost:3000/api/auth/login`
- **Body de Postman (raw JSON):**
    ```json
    {
      "email": "miusuario@test.com",
      "password": "miPassword123"
    }
    ```
- **Acción:** Clic en "Send".
- **Comportamiento esperado:** El servidor te devolverá algo como:
    ```json
    {
      "token": "eyJhbGciOiJIUzI1NiIsIn... (cadena super larga del Token)",
      "nombre": "Prueba Usuario"
    }
    ```
> **MUY IMPORTANTE:** Copia toda la cadena de texto del `"token"`.

---

## PASO 5: Configurador el Token Bearer en Postman

Para todas las rutas que se mencionan en los siguientes pasos, tienes que adjuntarle al Postman tus "Credenciales" (Token):
1. En tu petición de Postman, ve a la pestaña **"Authorization"** (junto a Params/Headers).
2. En la opción **Type**, selecciona **"Bearer Token"**.
3. Pega en el campo **Token** la cadena larga que copiaste en el Paso 4.

---

## PASO 6: Agregar un Superhéroe a Favoritos (Protegida)

- **Método:** `POST`
- **URL:** `http://localhost:3000/api/heroes/favorites`
- **Autorización:** *Asegúrate de haber puesto tu Bearer Token en el Paso 5.*
- **Body de Postman (raw JSON):**
    ```json
    {
       "heroId": 1
    }
    ```
- **Acción:** Clic en "Send" (El ID 1 corresponde por defecto a Superman). Te responderá "Héroe agregado a favoritos".

---

## PASO 7: Ver tus Favoritos (Protegida)

- **Método:** `GET`
- **URL:** `http://localhost:3000/api/heroes/favorites`
- **Autorización:** *Asegúrate de haber puesto tu Bearer Token en el Paso 5.*
- **Acción:** Clic en "Send". Verás la lista JSON con la información de Superman y los héroes que hayas guardado.

---

## PASO 8: Funciones de Administrador (CRUD de héroes)

*(Estas rutas también necesitan autorización Bearer Token)*

### Agregar un nuevo Héroe:
- **Método:** `POST`
- **URL:** `http://localhost:3000/api/heroes/`
- **Body:**
  ```json
  {
      "nombre": "Aquaman",
      "poder": "Telepatía marina",
      "imagen_url": "Aquaman.png"
  }
  ```

### Actualizar un Héroe existente:
- **Método:** `PUT`
- **URL:** `http://localhost:3000/api/heroes/1` *(Donde 1 es el ID del héroe a actualizar)*
- **Body:**
  ```json
  {
      "debilidad": "Falta prolongada al agua de mar"
  }
  ```

### Eliminar un Héroe:
- **Método:** `DELETE`
- **URL:** `http://localhost:3000/api/heroes/7` *(Donde 7 es el ID del héroe a eliminar)*
- **Body:** No lleva contenido.
