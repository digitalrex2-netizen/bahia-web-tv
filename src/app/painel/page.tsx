import { exigirUsuario } from "@/lib/sessao";
import { pode } from "@/lib/papeis";
import { Ativar2FA } from "./ativar";

export const dynamic = "force-dynamic";

export default async function Painel() {
  const u = await exigirUsuario();
  const publica = pode(u.papel, "publicar");
  return (
    <>
      <h1>Painel</h1>
      <p>{u.nome} · {u.papel}</p>
      {publica && !u.doisFatores ? (
        <Ativar2FA />
      ) : (
        <p>Fase 1: acesso e permissões. As matérias vêm na Fase 2.</p>
      )}
    </>
  );
}
