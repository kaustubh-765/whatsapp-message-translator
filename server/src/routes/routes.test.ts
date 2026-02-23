import { describe, it, expect, beforeAll, afterAll } from "vitest"
import Fastify from "fastify"
import cors from "@fastify/cors"
import rateLimit from "@fastify/rate-limit"
import { translateRoute } from "./translate"
import { detectRoute } from "./detect"
import { healthRoute } from "./health"
import { createTranslator } from "../plugins/translator"

async function buildServer() {
  const fastify = Fastify()
  
  const translator = createTranslator()
  fastify.decorate("translator", translator)
  
  await fastify.register(cors, { origin: "*" })
  await fastify.register(rateLimit, { max: 100, timeWindow: "1 minute" })
  await fastify.register(translateRoute)
  await fastify.register(detectRoute)
  await fastify.register(healthRoute)
  
  await fastify.ready()
  
  return fastify
}

describe("Health Routes", () => {
  it("should return ok status", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "GET",
      url: "/health"
    })
    
    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.status).toBe("ok")
  })
  
  it("should return service status", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "GET",
      url: "/api/status"
    })
    
    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.status).toBe("ok")
    expect(body.services).toBeDefined()
  })
})

describe("Translate Route", () => {
  it("should translate text", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/translate",
      payload: {
        text: "Hello world",
        targetLang: "es"
      }
    })
    
    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.success).toBe(true)
    expect(body.translation).toBeDefined()
  })
  
  it("should validate request body", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/translate",
      payload: {
        text: ""
      }
    })
    
    expect(response.statusCode).toBe(400)
    const body = JSON.parse(response.body)
    expect(body.success).toBe(false)
  })
  
  it("should handle context parameter", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/translate",
      payload: {
        text: "Hello",
        targetLang: "es",
        context: ["Previous message 1", "Previous message 2"]
      }
    })
    
    expect(response.statusCode).toBe(200)
  })
  
  it("should reject text longer than 5000 characters", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/translate",
      payload: {
        text: "a".repeat(5001),
        targetLang: "es"
      }
    })
    
    expect(response.statusCode).toBe(400)
  })
})

describe("Detect Route", () => {
  it("should detect language", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/detect",
      payload: {
        text: "Hello world"
      }
    })
    
    expect(response.statusCode).toBe(200)
    const body = JSON.parse(response.body)
    expect(body.success).toBe(true)
    expect(body.language).toBeDefined()
  })
  
  it("should validate request body", async () => {
    const fastify = await buildServer()
    
    const response = await fastify.inject({
      method: "POST",
      url: "/api/detect",
      payload: {}
    })
    
    expect(response.statusCode).toBe(400)
  })
})
