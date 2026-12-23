-- 009: limite de envios do público por pessoa (aditiva). Guarda só uma impressão HMAC da origem por hora, nunca o IP.
alter table envios_publico add column if not exists origem text;
create index if not exists envios_publico_origem on envios_publico (origem, criado_em desc);
insert into schema_migracoes (nome) values ('009_envios_origem.sql') on conflict (nome) do nothing;
