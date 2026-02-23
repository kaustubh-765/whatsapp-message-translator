import { FastifyPluginAsync } from "fastify";
interface TranslationResult {
    translation: string;
    sourceLang: string;
    engine: "deepl" | "openai" | "mock";
}
interface TranslatorEngine {
    translate(text: string, targetLang: string, context?: string[]): Promise<TranslationResult>;
    detect(text: string): Promise<string>;
}
declare class MockTranslator implements TranslatorEngine {
    translate(text: string, targetLang: string): Promise<TranslationResult>;
    detect(): Promise<string>;
}
declare module "fastify" {
    interface FastifyInstance {
        translator: TranslatorEngine;
    }
}
declare function createTranslator(): TranslatorEngine;
export declare const translatorPlugin: FastifyPluginAsync;
export { TranslatorEngine, MockTranslator, createTranslator };
