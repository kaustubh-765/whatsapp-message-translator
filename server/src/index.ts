import Fastify from "fastify"
import cors from "@fastify/cors"
import rateLimit from "@fastify/rate-limit"
import { translateRoute } from "./routes/translate"
import { detectRoute } from "./routes/detect"
import { healthRoute } from "./routes/health"
import { authPlugin } from "./plugins/auth"
import { createTranslator, TranslatorEngine } from "./plugins/translator"

declare module "fastify" {
  interface FastifyInstance {
    translator: TranslatorEngine
  }
}

const fastify = Fastify({
  logger: process.env.NODE_ENV !== "production" ? true : false
})

async function start() {
  const translator = createTranslator()
  fastify.decorate("translator", translator)
  
  console.log("Translator initialized:", !!fastify.translator)
  
  await fastify.register(cors, {
    origin: process.env.NODE_ENV === "production" 
      ? [process.env.EXTENSION_ID || ""] 
      : "*",
    methods: ["GET", "POST"]
  })
  
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute"
  })
  
  await fastify.register(authPlugin)
  
  await fastify.register(translateRoute)
  await fastify.register(detectRoute)
  await fastify.register(healthRoute)
  
  const port = parseInt(process.env.PORT || "3000", 10)
  
  try {
    await fastify.listen({ port, host: "0.0.0.0" })
    console.log(`Server running on port ${port}`)
  } catch (err) {
    fastify.log.error(err)
    process.exit(1)
  }
}

start()

export { fastify }
