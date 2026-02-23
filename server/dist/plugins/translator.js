"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MockTranslator = exports.translatorPlugin = void 0;
exports.createTranslator = createTranslator;
const openai_1 = __importDefault(require("openai"));
class MockTranslator {
    async translate(text, targetLang) {
        await new Promise(r => setTimeout(r, 10));
        return {
            translation: `[${targetLang.toUpperCase()}] ${text}`,
            sourceLang: "auto",
            engine: "mock"
        };
    }
    async detect() {
        return "en";
    }
}
exports.MockTranslator = MockTranslator;
class DeepLTranslator {
    constructor(apiKey) {
        this.apiKey = apiKey;
        this.endpoint = apiKey.endsWith(":fx")
            ? "https://api-free.deepl.com/v2"
            : "https://api.deepl.com/v2";
    }
    async translate(text, targetLang) {
        const response = await fetch(`${this.endpoint}/translate`, {
            method: "POST",
            headers: {
                "Authorization": `DeepL-Auth-Key ${this.apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: [text],
                target_lang: targetLang.toUpperCase()
            })
        });
        if (!response.ok) {
            throw new Error(`DeepL API error: ${response.status}`);
        }
        const data = await response.json();
        return {
            translation: data.translations[0].text,
            sourceLang: data.translations[0].detected_source_language,
            engine: "deepl"
        };
    }
    async detect(text) {
        const response = await fetch(`${this.endpoint}/translate`, {
            method: "POST",
            headers: {
                "Authorization": `DeepL-Auth-Key ${this.apiKey}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                text: [text],
                target_lang: "EN"
            })
        });
        if (!response.ok) {
            return "en";
        }
        const data = await response.json();
        return data.translations[0].detected_source_language;
    }
}
class OpenAITranslator {
    constructor(apiKey) {
        this.openai = new openai_1.default({ apiKey });
    }
    async translate(text, targetLang, context = []) {
        const contextPrompt = context.length > 0
            ? `\n\nPrevious messages for context:\n${context.map((m, i) => `${i + 1}. ${m}`).join("\n")}`
            : "";
        const response = await this.openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `You are a professional translator. Translate the given text to ${targetLang}. Maintain the tone, style, and meaning. Return only the translation, nothing else.${contextPrompt}`
                },
                {
                    role: "user",
                    content: text
                }
            ],
            max_tokens: 1000,
            temperature: 0.3
        });
        const translation = response.choices[0]?.message?.content || text;
        return {
            translation,
            sourceLang: "auto",
            engine: "openai"
        };
    }
    async detect(text) {
        const response = await this.openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: "Identify the language of the text. Return only the ISO 639-1 language code (e.g., 'en', 'es', 'fr')."
                },
                {
                    role: "user",
                    content: text
                }
            ],
            max_tokens: 10,
            temperature: 0
        });
        return response.choices[0]?.message?.content?.trim() || "en";
    }
}
function createTranslator() {
    const deeplKey = process.env.DEEPL_KEY;
    const openaiKey = process.env.OPENAI_KEY;
    const useMock = process.env.USE_MOCK === "true" || (!deeplKey && !openaiKey);
    if (useMock) {
        return new MockTranslator();
    }
    else if (deeplKey) {
        return new DeepLTranslator(deeplKey);
    }
    else if (openaiKey) {
        return new OpenAITranslator(openaiKey);
    }
    return new MockTranslator();
}
const translatorPlugin = async (fastify) => {
    const translator = createTranslator();
    if (!fastify.hasDecorator("translator")) {
        fastify.decorate("translator", translator);
    }
};
exports.translatorPlugin = translatorPlugin;
