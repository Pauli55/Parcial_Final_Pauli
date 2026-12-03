# API del parcial final — Computación en Internet 3

API en NestJS + TypeORM + PostgreSQL que consumen el preparcial (`club`) y el parcial (`program`) de Next.js. **No tienes que modificarla.**

## Cómo levantarla

```bash
docker compose up -d      # PostgreSQL en el puerto 5433
cp .env.example .env
npm install
npm run start:dev         # http://localhost:9000/api (Swagger)
```

Carga los datos de prueba (borra estudiantes, programas y clubes anteriores):

```bash
curl http://localhost:9000/api/seed
```

## Usuarios de prueba

| Rol | Email | Contraseña |
|---|---|---|
| admin | `admin@icesi.edu.co` | `Admin12345` |
| teacher | `teacher@icesi.edu.co` | `Teacher12345` |

El token dura 1 hora.

## Autenticación

`POST /api/user/auth` con `{ "email", "password" }` devuelve `{ id, email, token }`. Los endpoints protegidos esperan `Authorization: Bearer <token>`.

## Programas

| Método y ruta | Acceso | Notas |
|---|---|---|
| `GET /api/program?limit=&skip=` | Público | Sin estudiantes |
| `GET /api/program/:id` | Público | Incluye `students`. `400` si no es UUID, `404` si no existe |
| `POST /api/program` | admin | `{ name, code, credits }`. `name` ≥ 3, `code` 3–6 mayúsculas, `credits` entero positivo. `409` si se repite |
| `POST /api/program/bulk` | admin | `{ programs: [...] }`, todo o nada |
| `PATCH /api/program/:id/students` | admin | `{ studentIds: [uuid] }`. Acumula; `404` si algún estudiante no existe |

## Clubes

| Método y ruta | Acceso | Notas |
|---|---|---|
| `GET /api/club?limit=&skip=` | Público | Sin miembros |
| `GET /api/club/:term` | Público | Por UUID o nombre. Incluye `members`. `404` si no existe |
| `POST /api/club` | admin o teacher | `{ name, description?, maxMembers }`. `name` ≥ 3, `maxMembers` 2–50. `409` si se repite |
| `POST /api/club/:id/members` | admin o teacher | `{ emails: [string] }`. `404` email inexistente, `400` si supera el cupo; en ambos casos no inscribe a nadie |
| `DELETE /api/club/:id` | admin | `200` con `{ id }` |

## Estudiantes

`GET /api/student?limit=` y `GET /api/student/:term`, públicos.

## Errores

El cuerpo de error es `{ statusCode, message, error }`; en validaciones, `message` es un arreglo.
