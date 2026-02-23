"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.detectRoute = void 0;
const zod_1 = require("zod");
const detectSchema = zod_1.z.object({
    text: zod_1.z.string().min(1).max(5000)
});
const detectRoute = async (fastify) => {
    fastify.post("/api/detect", async (request, reply) => {
        const body = detectSchema.safeParse(request.body);
        if (!body.success) {
            return reply.status(400).send({
                success: false,
                error: "Invalid request body"
            });
        }
        const { text } = body.data;
        try {
            const language = await fastify.translator.detect(text);
            return {
                success: true,
                language
            };
        }
        catch (error) {
            fastify.log.error(error);
            return reply.status(500).send({
                success: false,
                error: "Language detection failed"
            });
        }
    });
};
exports.detectRoute = detectRoute;
