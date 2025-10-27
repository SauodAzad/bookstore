# Upgraded Template — Assumptions & Notes

Upgrades included (Standard):
- User Service: Node.js + MySQL (Sequelize) + bcrypt password hashing + JWT authentication.
- Catalog Service: Go + MongoDB (official driver).
- Docker Compose adds mysql and mongo services.
- GitHub Actions CI updated for each service to spin up DB services for testing.
- Postman collection included.

Limitations / Next steps:
- Production hardening (CORS security, rate limiting, secret management) is still required.
- Add TLS, central logging, monitoring, and service discovery for a production setup.
- You should rotate JWT_SECRET and DB credentials; do not use default secrets in production.
