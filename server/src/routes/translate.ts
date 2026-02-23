import { FastifyPluginAsync } from "fastify"
import { z } from "zod"

const translateSchema = z.object({
  text: z.string().min(1).max(5000),
  targetLang: z.string().min(2).max(5),
  context: z.array(z.string()).max(5).optional()
})

export const translateRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post("/api/translate", {
    config: {
      rateLimit: {
        max: 50,
        timeWindow: "1 minute"
      }
    }
  }, async (request, reply) => {
    const body = translateSchema.safeParse(request.body)
    
    if (!body.success) {
      return reply.status(400).send({
        success: false,
        error: "Invalid request body",
        details: body.error.errors
      })
    }
    
    const { text, targetLang, context } = body.data
    
    try {
      if (!fastify.translator) {
        throw new Error("Translator not initialized")
      }
      const result = await fastify.translator.translate(text, targetLang, context)
      
      return {
        success: true,
        translation: result.translation,
        sourceLang: result.sourceLang,
        engine: result.engine
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({
        success: false,
        error: "Translation failed"
      })
    }
  })
}
