import { FastifyPluginAsync } from "fastify"
import { z } from "zod"

const detectSchema = z.object({
  text: z.string().min(1).max(5000)
})

export const detectRoute: FastifyPluginAsync = async (fastify) => {
  fastify.post("/api/detect", async (request, reply) => {
    const body = detectSchema.safeParse(request.body)
    
    if (!body.success) {
      return reply.status(400).send({
        success: false,
        error: "Invalid request body"
      })
    }
    
    const { text } = body.data
    
    try {
      const language = await fastify.translator.detect(text)
      
      return {
        success: true,
        language
      }
    } catch (error) {
      fastify.log.error(error)
      return reply.status(500).send({
        success: false,
        error: "Language detection failed"
      })
    }
  })
}
