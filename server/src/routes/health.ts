import { FastifyPluginAsync } from "fastify"

export const healthRoute: FastifyPluginAsync = async (fastify) => {
  fastify.get("/health", async () => {
    return {
      status: "ok",
      timestamp: new Date().toISOString(),
      version: process.env.npm_package_version || "1.0.0"
    }
  })
  
  fastify.get("/api/status", async () => {
    const hasDeepL = !!process.env.DEEPL_KEY
    const hasOpenAI = !!process.env.OPENAI_KEY
    const hasSupabase = !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_KEY)
    
    return {
      status: "ok",
      services: {
        translator: hasDeepL ? "deepl" : hasOpenAI ? "openai" : "mock",
        auth: hasSupabase ? "supabase" : "mock"
      }
    }
  })
}
