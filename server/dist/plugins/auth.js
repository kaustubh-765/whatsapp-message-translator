"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.authPlugin = void 0;
const supabase_js_1 = require("@supabase/supabase-js");
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY;
const authPlugin = async (fastify) => {
    if (supabaseUrl && supabaseServiceKey) {
        const supabase = (0, supabase_js_1.createClient)(supabaseUrl, supabaseServiceKey);
        fastify.decorate("supabase", supabase);
        fastify.decorate("verifyToken", async (token) => {
            try {
                const { data, error } = await supabase.auth.getUser(token);
                if (error || !data.user) {
                    return null;
                }
                return {
                    userId: data.user.id,
                    email: data.user.email
                };
            }
            catch {
                return null;
            }
        });
    }
    else {
        fastify.decorate("supabase", null);
        fastify.decorate("verifyToken", async (token) => {
            if (process.env.NODE_ENV !== "production" && token === "test-token") {
                return { userId: "test-user" };
            }
            return null;
        });
    }
};
exports.authPlugin = authPlugin;
