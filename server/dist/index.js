"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.fastify = void 0;
const fastify_1 = __importDefault(require("fastify"));
const cors_1 = __importDefault(require("@fastify/cors"));
const rate_limit_1 = __importDefault(require("@fastify/rate-limit"));
const translate_1 = require("./routes/translate");
const detect_1 = require("./routes/detect");
const health_1 = require("./routes/health");
const auth_1 = require("./plugins/auth");
const translator_1 = require("./plugins/translator");
const fastify = (0, fastify_1.default)({
    logger: process.env.NODE_ENV !== "production" ? true : false
});
exports.fastify = fastify;
async function start() {
    await fastify.register(cors_1.default, {
        origin: process.env.NODE_ENV === "production"
            ? [process.env.EXTENSION_ID || ""]
            : "*",
        methods: ["GET", "POST"]
    });
    await fastify.register(rate_limit_1.default, {
        max: 100,
        timeWindow: "1 minute"
    });
    await fastify.register(auth_1.authPlugin);
    await fastify.register(translator_1.translatorPlugin);
    await fastify.register(translate_1.translateRoute);
    await fastify.register(detect_1.detectRoute);
    await fastify.register(health_1.healthRoute);
    const port = parseInt(process.env.PORT || "3000", 10);
    try {
        await fastify.listen({ port, host: "0.0.0.0" });
        console.log(`Server running on port ${port}`);
    }
    catch (err) {
        fastify.log.error(err);
        process.exit(1);
    }
}
start();
