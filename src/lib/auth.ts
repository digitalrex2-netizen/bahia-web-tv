import { betterAuth } from "better-auth";
import { twoFactor } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { pool } from "./db";

// Cadastro só para e-mails já cadastrados e ativos em "perfis".
async function emailAutorizado(email: string): Promise<boolean> {
  const r = await pool().query(
    "select 1 from perfis where lower(email) = lower($1) and ativo",
    [email],
  );
  return r.rowCount === 1;
}

export const auth = betterAuth({
  appName: "Bahia Web TV",
  trustedOrigins: ["https://bahiawebtv.com.br", "https://teste.bahiawebtv.com.br"],
  database: pool(),
  emailAndPassword: { enabled: true, minPasswordLength: 12 },
  plugins: [twoFactor({ issuer: "Bahia Web TV" }), nextCookies()],
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (!(await emailAutorizado(user.email))) {
            throw new Error("E-mail sem convite");
          }
          return { data: user };
        },
      },
    },
  },
});
