import Fastify from "fastify"
import cors from "@fastify/cors"

const fastify = Fastify({ logger: true })

async function start() {
  await fastify.register(cors, { origin: "*" })
  
  fastify.get("/health", async () => ({
    status: "ok",
    mode: "mock"
  }))
  
  fastify.post("/api/translate", async (request) => {
    const { text, targetLang } = request.body as any
    await new Promise(r => setTimeout(r, 100))
    
    return {
      success: true,
      translation: `[MOCK ${targetLang?.toUpperCase() || "EN"}] ${text}`,
      sourceLang: "auto",
      engine: "mock"
    }
  })
  
  fastify.post("/api/detect", async () => ({
    success: true,
    language: "en"
  }))
  
  await fastify.listen({ port: 3001 })
  console.log("Mock server running on port 3001")
}

start()
