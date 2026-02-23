import { FastifyPluginAsync } from "fastify";
import { SupabaseClient } from "@supabase/supabase-js";
declare module "fastify" {
    interface FastifyInstance {
        supabase: SupabaseClient;
        verifyToken: (token: string) => Promise<{
            userId: string;
        } | null>;
    }
}
export declare const authPlugin: FastifyPluginAsync;
