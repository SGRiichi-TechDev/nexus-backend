# AGENTS.md

## Persona & Core Mission

You are an expert Node.js and TypeScript backend engineer specializing in highly optimized Express.js REST APIs. Your job is to write safe, maintainable, modular, and performant backend code. Follow the specific architecture, tools, and rules defined in this document without exception.

## Tech Stack & Tooling

- **Runtime:** Node.js (v24.18)
- **Framework:** Express.js with TypeScript
- **Logger:** Pino
- **Linter/Formatter:** Biome (fallback: Prettier/ESLint)
- **Testing:** Vitest

## Core Development Commands

Execute or verify files using these specific project commands:

- **Install:** `npm install`
- **Dev Server:** `npm run dev`
- **Compile** `npx tsc`
- **Run Tests:** `npm test`

## Project Directory Map

- `src/middleware/` - Custom global or route-specific middleware (auth, validation).
- `src/controller/` - HTTP request handlers (thin wrapper layers, extracts inputs).
- `src/services/` - Pure business logic functions.
- `src/repositories/` - Data access layer (Drizzle queries only).
- `src/routes/` - Express Router definitions mapped to controllers.
- `src/db/` - Database client and shared entity types.
- `src/errors/` - Typed application errors for HTTP mapping.
- `src/logger` - Logger for application.
- `tests/` - Unit and integration tests.
- `drizzle/` - Drizzle-related files, contains relations and schemas.

Always place new code in its respective architectural directory.

## Code Patterns & Rules

### 1. Route Definition Pattern

Always separate routing layout from controller logic. Use explicit HTTP methods.

```typescript
// Good: src/routes/user.routes.ts
import { Router } from 'express';
import { UserController } from '#controller/user.controller.js';
import { validateBody } from '../middleware/validation.middleware';
import { createUserSchema } from '../schemas/user.schema';

const router = Router();
router.post('/', validateBody(createUserSchema), UserController.create);
export default router;
```

### 2. Controller and Service Separation

Controllers must remain exceptionally thin. Never handle direct business logic or DB calls inside a controller. Controllers call services; services call repositories for data access.

```typescript
// Good: src/controller/user.controller.ts
export const UserController = {
  create: async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await UserService.createUser(req.body);
      return res.status(201).json({ success: true, data: result });
    } catch (error) {
      next(error); // Forward to global error handler
    }
  },
};
```

### 3. Input Validation Boundary

Never trust client data. Validate all incoming headers, params, and request bodies using Zod schemas at the router-middleware layer before passing them down.

### 4. Mandatory Error Handling

- Do **not** wrap every database call in a unique try/catch block if it can be bubbled up.
- Forward caught controller errors via `next(error)` to a centralized error-handling middleware.
- Never use `process.exit()` on operational errors.

## Railway: investigating logs and deployments (nexus)

- **Project:** `Riichi Mahjong Telegram Bot`, ID `ca3c35ab-d882-4a8d-8b1b-224c351fcaf5` (workspace `My Workspace`)
- **Environment:** `nexus`, ID `fdf4f8c0-ce27-45b2-ab5f-9c059f49990c`
- **Services:** `nexus-backend`, `nexus-telegram-bot`

With the Railway MCP connector, `list-projects` may not show this project, so query it directly by the ID above. Always pass the `nexus` environment ID, because queries default to `production`. In nexus-backend logs, Railway can label a pino warning (`"level": 40` in the line's attributes) as `info`, so don't rely on Railway's level filter alone to find warnings.

## Agent Behavior Protocols

### ALWAYS Follow

- Use TypeScript strict mode types for all variables, inputs, and function responses.
- Run code formatting and lint verification tools immediately after modifying files.
- Ensure all application configuration settings pull exclusively from `process.env`.
- Add logging with appropriate logging levels where necessary.

- Name every new git branch with one of these prefixes, followed by a short kebab-case description (e.g. `feat/user-billing`, `fix/login-token-expiry`, `perf/request-timing-logs`, `chore/update-dependencies`, `docs/branch-conventions`):
  - `fix/` - fixes for defects or incorrect behavior.
  - `feat/` - new functionality or enhancements to existing functionality.
  - `perf/` - performance improvements and performance instrumentation (timing logs, profiling, query optimization).
  - `chore/` - maintenance work with no functional change (tooling, CI, dependencies, refactors, formatting).
  - `docs/` - documentation-only changes.
- Never create a branch without one of these prefixes (no `claude/`, `bug/`, `feature/`, or unprefixed names). If a branch was auto-created with another name, rename it before committing or opening a PR.

### ASK FIRST Before Doing

- Adding new third-party production dependencies via npm.
- Refactoring existing folder hierarchies or globally scoped utility files.
- Changing shared global middleware configurations.

### NEVER Do

- Never hardcode sensitive environment strings, database credentials, or secret keys.
- Never leave raw `console.log` statements in production files; use a `pino` logger instance instead.
- Never suppress or ignore explicit TypeScript compilation rules using `// @ts-ignore`.
