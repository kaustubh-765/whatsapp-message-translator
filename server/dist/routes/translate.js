"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.translateRoute = void 0;
const zod_1 = require("zod");
const translateSchema = zod_1.z.object({
    text: zod_1.z.string().min(1).max(5000),
    targetLang: zod_1.z.string().min(2).max(5),
    context: zod_1.z.array(zod_1.z.string()).max(5).optional()
});
const translateRoute = async (fastify) => {
    fastify.post("/api/translate", {
        config: {
            rateLimit: {
                max: 50,
                timeWindow: "1 minute"
            }
        }
    }, async (request, reply) => {
        const body = translateSchema.safeParse(request.body);
        if (!body.success) {
            return reply.status(400).send({
                success: false,
                error: "Invalid request body",
                details: body.error.errors
            });
        }
        const { text, targetLang, context } = body.data;
        try {
            if (!fastify.translator) {
                throw new Error("Translator not initialized");
            }
            const result = await fastify.translator.translate(text, targetLang, context);
            return {
                success: true,
                translation: result.translation,
                sourceLang: result.sourceLang,
                engine: result.engine
            };
        }
        catch (error) {
            fastify.log.error(error);
            return reply.status(500).send({
                success: false,
                error: "Translation failed"
            });
        }
    });
};
exports.translateRoute = translateRoute;
