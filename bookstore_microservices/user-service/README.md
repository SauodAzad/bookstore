# User Service (Node.js + Express + MySQL + JWT)

Endpoints:
- POST /signup { email, password, name } -> returns token
- POST /login { email, password } -> returns token
- GET /me (Authorization: Bearer <token>)
- PUT /me (Authorization: Bearer <token>)
- POST /me/reset-password (Authorization: Bearer <token>)

Env: copy .env.example -> .env and set values.

To run locally with Docker Compose:
- docker-compose up --build
- then run: docker exec -it <user-service-container> npm run seed
