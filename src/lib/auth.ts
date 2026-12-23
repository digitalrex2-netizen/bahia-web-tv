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
  emailAndPassword: { enabled: true, minPasswordLength: 12, maxPasswordLength: 128 },
  // Sessão da redação: dura 2 dias sem uso, renovada a cada 4 h de uso; cookies sempre seguros em HTTPS.
  session: { expiresIn: 60 * 60 * 24 * 2, updateAge: 60 * 60 * 4, freshAge: 60 * 15 },
  advanced: {
    useSecureCookies: (process.env.BETTER_AUTH_URL ?? "").startsWith("https://"),
    cookiePrefix: "bwt",
  },
  // Limite de tentativas guardado no banco (vale entre instâncias da Vercel). Tabela em db/003_rate_limit.sql.
  rateLimit: {
    enabled: true,
    storage: "database",
    window: 60,
    max: 60,
    customRules: {
      "/sign-in/email": { window: 300, max: 5 },
      "/sign-up/email": { window: 3600, max: 5 },
      "/two-factor/verify-totp": { window: 300, max: 5 },
      "/two-factor/verify-backup-code": { window: 300, max: 5 },
    },
  },
  plugins: [twoFactor({ issuer: "Bahia Web TV" }), nextCookies()],
  databaseHooks: {
    // Cada entrada no painel fica na auditoria (sem IP). Falha aqui nunca impede o login.
    session: {
      create: {
        after: async (sessao) => {
          await pool().query(
            `insert into auditoria (usuario_id, acao, entidade, entidade_id)
             select p.id, 'entrou', 'sessao', null from public."user" u join perfis p on lower(p.email) = lower(u.email)
              where u.id = $1`,
            [sessao.userId],
          ).catch(() => {});
        },
      },
    },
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
