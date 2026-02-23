# WhatsApp Translator MVP: Technical Blueprint

## Instructions for OpenCode
This document serves as the master specification for the WhatsApp Translator project.

- Use **Plan mode** to analyze the requirements and architecture defined below.
- Once the project structure is initialized, switch to **Build mode** to execute the tasks outlined in the `Plan.md` section.
- Ensure all code adheres to the directory structure and security boundaries provided.

---

## 1. Design Architecture

The system utilizes a **Linguistic Middleware Architecture** to intercept and transform message data at the presentation layer of WhatsApp Web.

### Frontend (Browser Extension)
- Built on the **WebExtensions API (Manifest V3)**.
- Uses a `MutationObserver` to track the chat container for new message nodes.
- Injects a **Shadow DOM layer** to render translation overlays without breaking WhatsApp's native styling.

### Backend (Translation Gateway)
- High-performance **Node.js** service.
- Proxies requests to Neural Machine Translation (NMT) engines.
- Maintains a short-term context buffer (last 5 messages) to provide Large Language Models (LLMs) with context for accurate gender and tone resolution.

### Infrastructure
- Containerized deployment using **Docker**.
- Ensures environment parity between local development, testing, and production.

---

## 2. Tech Stack

| Component          | Technology                  | Rationale |
|--------------------|----------------------------|------------|
| Framework          | Plasmo (React + Vite)      | Simplifies Manifest V3 builds and HMR for extensions |
| Styling            | Tailwind CSS               | Utility-first styling with Shadow DOM isolation |
| Server             | Fastify                    | Extremely low overhead for high-concurrency translation requests |
| Database           | Supabase (PostgreSQL)      | Rapid development of auth and user usage tracking |
| AI/NMT             | DeepL + OpenAI GPT-4o-mini | DeepL for speed; OpenAI for contextual/professional tone |
| Containerization   | Docker                     | Provides isolated runtimes for the API and mock services |

---

## 3. Directory Structure

```
/wa-translator-root
├── /extension              # Chrome Extension Source (Plasmo)
│   ├── /assets             # Icons & static assets
│   ├── /src
│   │   ├── /contents       # Content scripts for DOM interaction
│   │   ├── /background     # Service worker for API orchestration
│   │   ├── /components     # React UI components (Popup, Overlays)
│   │   └── /services       # API & Storage logic
├── /server                 # Backend API (Fastify)
│   ├── /src
│   │   ├── /plugins        # Auth and AI engine wrappers
│   │   └── /routes         # Translation endpoints
│   └── Dockerfile.server
├── /infra                  # Deployment Configuration
│   ├── /testing            # Mock API definitions for local tests
│   └── /prod               # Production environment configs
├── docker-compose.yml      # Orchestration file
└── Plan.md                 # Detailed Implementation Roadmap
```

---

## 4. Plan.md: Implementation Roadmap

### Phase 1: Core Engine (Foundations)

1. **Initialize Workspace**
   - Run `plasmo init`
   - Setup backend directory

2. **DOM Selector Engine**
   - Target message bubbles using stable attributes like:
     ```
     [data-pre-plain-text]
     ```
   - Avoid obfuscated class names.

3. **MutationObserver Implementation**
   - Create a robust observer.
   - Trigger on `childList` additions within the main chat container.

4. **UI Injection**
   - Build a hover-activated **"Translate"** button.
   - Use a Shadow DOM container to prevent CSS bleeding.

---

### Phase 2: Translation Pipeline (Logic)

1. **API Proxy**
   - Develop Fastify endpoint for text translation requests.

2. **Contextual Buffer**
   - Send the previous five messages to OpenAI for improved translation accuracy.

3. **Caching Layer**
   - Use `chrome.storage.local` to cache translations.
   - Reduce API costs and latency for repeated messages.

4. **Outgoing Interceptor**
   - Listen for the `Enter` key in the input field.
   - Translate text before it is sent.

---

### Phase 3: Operations & Deployment

1. **Authentication**
   - Implement Supabase Auth in the extension popup.

2. **Usage Guardrails**
   - Add backend rate-limiting to prevent API abuse.

3. **Dockerization**
   - Build and test Docker images for:
     - Backend
     - Local mock translation service

---

## 5. Deployment Strategy (Docker)

### Production Dockerfile (`/server/Dockerfile.server`)

```dockerfile
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
ENV NODE_ENV=production
EXPOSE 3000
CMD ["node", "dist/index.js"]
```

---

### Orchestration (`docker-compose.yml`)

```yaml
version: '3.8'
services:
  translator-api:
    build:
      context: ./server
      dockerfile: Dockerfile.server
    environment:
      - DATABASE_URL=${PROD_DB_URL}
      - DEEPL_KEY=${DEEPL_KEY}
    networks:
      - wa_network
    restart: always

  redis-cache:
    image: redis:alpine
    networks:
      - wa_network

networks:
  wa_network:
    driver: bridge
```

---

## 6. Environment Boundaries

| Feature              | Testing / Local Env                          | Production Env                          |
|----------------------|-----------------------------------------------|-------------------------------------------|
| Translation Engine   | Local Mock API (returning dummy text)        | DeepL / OpenAI (Real Keys Required)       |
| Auth Service         | Local bypass / Hardcoded tokens              | Supabase JWT Verification                 |
| Logging              | Verbose Console Logs                         | Structured JSON via Sentry/CloudWatch     |
| CORS Policy          | Allow all origins (*)                        | Restricted to specific Extension ID       |
| Docker Mode          | Hot-reloading enabled (Volumes)              | Immutable image (No host volumes)         |

---

## OpenCode Execution Instruction

Please start with:

**Phase 1 → Task 1 (Initialize Workspace)**  
in **Build mode**, using the directory structure provided as the workspace layout.