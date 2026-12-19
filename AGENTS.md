# Repository Guidelines

## Project Structure & Module Organization

- `srm-backend/` is the Java 21 Spring Boot service. Production code lives under `src/main/java/com/haosen/srm`, grouped into `auth`, `config`, `common`, and `demo`; runtime configuration is in `src/main/resources/application.yml`.
- `srm-frontend/` is the React 18 + TypeScript + Vite client. Put reusable UI in `src/components`, route pages in `src/pages`, and Refine integrations in `src/providers`.
- `docker-compose.yml` defines optional Keycloak and MariaDB services. Do not commit generated `target/`, `dist/`, or `node_modules/` contents.

## Build, Test, and Development Commands

```bash
cd srm-frontend && npm install       # install client dependencies
npm run dev                          # start Vite at http://localhost:5173
npm run build                        # type-check and create the production bundle
npm run preview                      # serve the built client locally

cd ../srm-backend && mvn spring-boot:run  # start the API at http://localhost:8080
mvn test                                  # run backend tests
```

Swagger UI is available at `/swagger-ui.html` while the backend is running. The frontend falls back to in-memory mock data when the API is unavailable.

## Coding Style & Naming Conventions

Use four-space indentation and conventional Java package naming. Name Java classes in `PascalCase`, methods and fields in `camelCase`, and keep controllers under the relevant feature package. Follow the existing TypeScript style of two-space indentation, double-quoted imports/strings, semicolons, and trailing commas. Use `PascalCase` for React components and `camelCase` for hooks, handlers, and providers. There is currently no repository-wide formatter or linter, so keep changes consistent with nearby files.

## Testing Guidelines

Backend tests should be added under `srm-backend/src/test/java` and use Spring Boot’s JUnit support, with names ending in `Tests`. The repository currently has no frontend test runner or committed test suite; `npm run build` is the available type-check and production-build check. For UI changes, also verify desktop and narrow mobile layouts manually.

## Commit & Pull Request Guidelines

The existing history uses Conventional Commit-style subjects such as `chore: init ...`. Keep subjects imperative, using a type such as `feat`, `fix`, `refactor`, `docs`, or `chore`. PRs should explain the user-visible change, list validation commands, link an issue when applicable, and include screenshots or a short screen recording for UI changes. Keep generated files, credentials, and machine-local configuration out of commits.

## Security & Configuration Tips

Never commit secrets. Use the ignored `application-local.yml` or local environment files for machine-specific settings. Treat the demo security and Docker credentials as development-only until real authentication and database integration are enabled.
