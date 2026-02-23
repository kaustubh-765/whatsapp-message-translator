import { FastifyPluginAsync } from "fastify"
import { createClient, SupabaseClient } from "@supabase/supabase-js"

declare module "fastify" {
  interface FastifyInstance {
    supabase: SupabaseClient
    verifyToken: (token: string) => Promise<{ userId: string } | null>
  }
}

interface AuthUser {
  userId: string
  email?: string
}

const supabaseUrl = process.env.SUPABASE_URL
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY

export const authPlugin: FastifyPluginAsync = async (fastify) => {
  if (supabaseUrl && supabaseServiceKey) {
    const supabase = createClient(supabaseUrl, supabaseServiceKey)
    
    fastify.decorate("supabase", supabase)
    
    fastify.decorate("verifyToken", async (token: string): Promise<AuthUser | null> => {
      try {
        const { data, error } = await supabase.auth.getUser(token)
        if (error || !data.user) {
          return null
        }
        return {
          userId: data.user.id,
          email: data.user.email
        }
      } catch {
        return null
      }
    })
  } else {
    fastify.decorate("supabase", null as any)
    
    fastify.decorate("verifyToken", async (token: string): Promise<AuthUser | null> => {
      if (process.env.NODE_ENV !== "production" && token === "test-token") {
        return { userId: "test-user" }
      }
      return null
    })
  }
}
