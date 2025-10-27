# Online Bookstore — Upgraded Microservices (Standard)

This upgraded template includes:
- User Service (Node.js, MySQL, JWT)
- Catalog Service (Go, MongoDB)
- docker-compose.yml wiring services + mysql + mongo
- GitHub Actions CI templates for both services
- Postman collection for quick API testing

How to run locally:
1. Copy .env.example in user-service to .env and adjust values if needed.
2. Run: docker-compose up --build
3. Seed user service (runs automatically if you exec seed script):
   docker exec -it <user-service-container> npm run seed
4. Seed catalog (optional):
   go run catalog-service/seed_books.go
5. Access:
   - User service: http://localhost:3001
   - Catalog service: http://localhost:3002

Notes:
- This is an educational template. Do not use defaults in production.
