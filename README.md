# WhatsApp Translator

A browser extension that provides real-time translation for WhatsApp Web messages using AI-powered neural machine translation.

## Overview

WhatsApp Translator intercepts messages in WhatsApp Web and provides instant translation capabilities. It uses a Linguistic Middleware Architecture that operates at the presentation layer, injecting translation overlays without disrupting WhatsApp's native functionality.

## End Goal

The project aims to break down language barriers in WhatsApp communication by:

1. **Seamless Integration** - Translate incoming messages with a single click
2. **Outgoing Translation** - Automatically translate messages before sending
3. **Context-Aware Translation** - Use conversation context for more accurate translations
4. **Privacy-First** - All processing happens locally or through your own servers
5. **Multi-Language Support** - Support for 10+ languages including English, Spanish, French, German, Portuguese, Italian, Japanese, Chinese, Arabic, and Hindi

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        WHATSAPP WEB                              │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │                    Content Script                        │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │    │
│  │  │  Mutation    │  │    DOM       │  │    UI        │  │    │
│  │  │  Observer    │──│   Selector   │──│  Injection   │  │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘  │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     BROWSER EXTENSION                            │
│  ┌──────────────────┐    ┌──────────────────┐                   │
│  │  Background      │    │  Chrome Storage  │                   │
│  │  Service Worker  │◄───│  (Cache Layer)   │                   │
│  └──────────────────┘    └──────────────────┘                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND API                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │                     Fastify Server                        │   │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────────────┐  │   │
│  │  │   Auth     │  │   Rate     │  │   Translation      │  │   │
│  │  │  Plugin    │  │  Limiter   │  │   Engine           │  │   │
│  │  └────────────┘  └────────────┘  └────────────────────┘  │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────┐
        │  DeepL   │   │ OpenAI   │   │  Mock    │
        │   API    │   │   API    │   │ Service  │
        └──────────┘   └──────────┘   └──────────┘
```

## Project Structure

```
whatsapp-translator/
├── extension/                    # Chrome Extension (Manifest V3)
│   ├── src/
│   │   ├── background/           # Service worker for API orchestration
│   │   │   └── index.ts          # Handles translation requests & caching
│   │   │
│   │   ├── contents/             # Content scripts (injected into WhatsApp Web)
│   │   │   ├── whatsapp.ts       # Main content script with DOM manipulation
│   │   │   └── content.css       # Styles for injected elements
│   │   │
│   │   ├── components/           # React UI components
│   │   │   ├── TranslateButton.tsx    # Hover-activated translate button
│   │   │   └── TranslationOverlay.tsx  # Shadow DOM translation display
│   │   │
│   │   ├── popup/                # Extension popup UI
│   │   │   ├── index.tsx         # Settings & configuration panel
│   │   │   └── index.html        # Popup HTML entry
│   │   │
│   │   └── services/             # Core business logic
│   │       ├── selectors.ts      # WhatsApp DOM selector engine
│   │       ├── observer.ts       # MutationObserver implementation
│   │       ├── storage.ts        # Chrome storage wrapper with caching
│   │       └── api.ts            # Backend API client
│   │
│   ├── manifest.json             # Extension manifest (Manifest V3)
│   ├── vite.config.ts            # Vite build configuration
│   └── dist/                     # Built extension (load in Chrome)
│
├── server/                       # Fastify Backend API
│   ├── src/
│   │   ├── index.ts              # Server entry point
│   │   │
│   │   ├── plugins/              # Fastify plugins
│   │   │   ├── auth.ts           # Supabase JWT authentication
│   │   │   └── translator.ts     # Translation engine (DeepL/OpenAI/Mock)
│   │   │
│   │   └── routes/               # API endpoints
│   │       ├── translate.ts      # POST /api/translate
│   │       ├── detect.ts         # POST /api/detect
│   │       └── health.ts         # GET /health, GET /api/status
│   │
│   ├── Dockerfile.server         # Production Docker image
│   └── dist/                     # Compiled JavaScript
│
├── infra/                        # Infrastructure configs
│   ├── testing/                  # Mock server for local development
│   └── prod/                     # Production environment templates
│
├── docker-compose.yml            # Docker orchestration
├── package.json                  # Root workspace config
└── .env.example                  # Environment variables template
```

## How It Works

### 1. Message Detection (Content Script)

The extension uses a **MutationObserver** to watch for new messages in WhatsApp Web:

```typescript
// Observer watches for DOM changes in chat container
startObserver((message) => {
  // Each new message triggers callback
  injectTranslateButton(message)
})
```

### 2. DOM Selector Engine

Messages are identified using stable WhatsApp attributes:

```typescript
const SELECTORS = {
  messageBubble: '[data-pre-plain-text]',  // Stable attribute
  messageText: 'span[dir="ltr"]',
  inputField: '[data-testid="conversation-compose-box-input"]'
}
```

### 3. UI Injection with Shadow DOM

Translate buttons are injected using **Shadow DOM** to prevent CSS conflicts:

```typescript
const shadow = container.attachShadow({ mode: "open" })
// Isolated styling, no bleeding from/to WhatsApp
```

### 4. Translation Pipeline

When user clicks "Translate":

```
1. Content Script captures message text
          │
          ▼
2. Chrome Storage checks for cached translation
          │
          ├─► Cache Hit → Return immediately
          │
          └─► Cache Miss → Continue
                    │
                    ▼
3. Background Service Worker sends to API
          │
          ▼
4. Backend routes to translation engine
          │
          ├─► DeepL API (fast, accurate)
          ├─► OpenAI GPT-4o-mini (contextual)
          └─► Mock Service (development)
                    │
                    ▼
5. Result cached and returned to UI
```

### 5. Contextual Translation

The last 5 messages are sent as context for improved accuracy:

```typescript
const context = getContextBuffer(chatId) // Last 5 messages
await translate(text, targetLang, context)
```

### 6. Outgoing Message Translation

The input interceptor translates before sending:

```typescript
inputField.addEventListener("keydown", async (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault()
    const translated = await translate(input.textContent)
    input.textContent = translated
    sendButton.click()
  }
})
```

## Tech Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| Extension Framework | Vite + @crxjs/vite-plugin | Fast builds with HMR |
| UI Framework | React 18 | Component-based UI |
| Styling | Shadow DOM + Inline CSS | Style isolation |
| Backend | Fastify | High-performance Node.js server |
| Translation | DeepL API / OpenAI GPT-4o-mini | Neural machine translation |
| Authentication | Supabase Auth | JWT-based user management |
| Caching | Chrome Storage API | Local translation cache |
| Containerization | Docker + Docker Compose | Consistent deployments |

## Installation

### Prerequisites

- Node.js 20+
- npm or yarn
- Chrome/Chromium browser

### Quick Start

```bash
# Clone the repository
git clone <repository-url>
cd whatsapp-translator

# Install dependencies
npm install

# Build the extension
npm run build:extension

# Start the backend server
npm run dev:server
```

### Load Extension in Chrome

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension/dist` folder

### Configure Environment

Create `.env` file in the server directory:

```env
# Translation APIs (at least one required)
DEEPL_KEY=your-deepl-api-key
OPENAI_KEY=your-openai-api-key

# Authentication (optional for development)
SUPABASE_URL=your-supabase-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_KEY=your-supabase-service-key

# Extension ID for CORS (production)
EXTENSION_ID=your-extension-id
```

## API Reference

### POST /api/translate

Translate text to target language.

**Request:**
```json
{
  "text": "Hello world",
  "targetLang": "es",
  "context": ["Previous message 1", "Previous message 2"]
}
```

**Response:**
```json
{
  "success": true,
  "translation": "Hola mundo",
  "sourceLang": "en",
  "engine": "deepl"
}
```

### POST /api/detect

Detect the language of text.

**Request:**
```json
{
  "text": "Bonjour le monde"
}
```

**Response:**
```json
{
  "success": true,
  "language": "fr"
}
```

### GET /health

Check server health status.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "version": "1.0.0"
}
```

## Testing

```bash
# Run all tests
npm test

# Run extension tests only
npm run test:extension

# Run server tests only
npm run test:server

# Run tests in watch mode
npm run test:watch
```

### Test Coverage

- **Extension**: 31 tests covering selectors, observer, storage, API client, and UI components
- **Server**: 10 tests covering routes, translation engines, and error handling

## Docker Deployment

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

## Development

### Development Mode

```bash
# Terminal 1: Start backend with hot reload
npm run dev:server

# Terminal 2: Build extension with watch mode
npm run dev:extension
```

### Debugging

Open Chrome DevTools on WhatsApp Web:
- Console shows `[WA Translator]` prefixed logs
- Network tab shows API requests to `localhost:3000`

### Adding New Languages

Edit `extension/src/popup/index.tsx`:

```typescript
<select value={settings.targetLanguage}>
  <option value="en">English</option>
  <option value="es">Spanish</option>
  // Add more languages...
</select>
```

## Security Considerations

1. **Content Security Policy** - Extension uses Manifest V3 with strict CSP
2. **Rate Limiting** - Backend limits requests to 100/minute per IP
3. **Input Validation** - All API inputs validated with Zod schemas
4. **CORS Protection** - Production mode restricts to extension ID
5. **No Message Storage** - Messages are not persisted, only cached temporarily

## Known Limitations

1. WhatsApp DOM selectors may break with WhatsApp updates
2. Requires backend server for translation (not fully client-side)
3. Rate limiting may affect heavy users
4. Some message types (images, documents) not supported

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- DeepL API for high-quality translations
- OpenAI for contextual translation capabilities
- Fastify team for the excellent web framework
- Plasmo/Vite ecosystem for extension development tooling
