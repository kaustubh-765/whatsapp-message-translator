Project Plan: WhatsApp Translator MVP
Phase 1: Core Content Injection (Weeks 1-2)
Task 1.1: Initialize Plasmo-based extension with Manifest V3.

Task 1.2: Implement the Selector Engine. Since WhatsApp obfuscates classes (e.g., _akbu), we will target stable attributes like [data-pre-plain-text] and role="row".

Task 1.3: Setup MutationObserver to detect new div entries in the chat container.

Task 1.4: Build the Shadow DOM UI for the "Translate" button that appears on message hover.

Phase 2: Translation Gateway & AI (Weeks 3-4)
Task 2.1: Develop the Fastify backend to proxy translation requests.

Task 2.2: Implement the context-aware translation logic. For any new message M 
new
​
 , we will fetch the previous messages M 
t−n
​
  to ensure gender and tone accuracy.

Task 2.3: Integrate DeepL API for fast, literal translations.

Task 2.4: Integrate OpenAI GPT-4o-mini for "Business Mode" (contextual/professional tone).

Phase 3: Monetization & Security (Weeks 5-6)
Task 3.1: Integrate Supabase Auth for user login within the extension popup.

Task 3.2: Connect LemonSqueezy or Stripe for subscription management.

Task 3.3: Implement PII (Personally Identifiable Information) masking on the client side before sending data to the server.

Task 3.4: Final performance audit: ensure DOM injection adds <50ms latency to WhatsApp Web's responsiveness.

