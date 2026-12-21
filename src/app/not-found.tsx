export const metadata = { title: "Página não encontrada | Bahia Web TV" };

export default function NaoEncontrada() {
  return (
    <>
      <h1>Página não encontrada</h1>
      <p>Não encontramos o que você procurou. O endereço pode ter mudado ou a matéria não está mais disponível.</p>
      <ul>
        <li><a href="/">Início</a></li>
        <li><a href="/noticias">Notícias</a></li>
        <li><a href="/busca">Busca</a></li>
      </ul>
    </>
  );
}
