# Catalog Service (Go + MongoDB)

Endpoints:
- GET /books
- POST /books
- PUT /books/{id}
- DELETE /books/{id}

Env:
- MONGO_URI (optional, default: mongodb://mongo:27017)

To run with docker-compose:
- docker-compose up --build
- To seed books: go run seed_books.go
