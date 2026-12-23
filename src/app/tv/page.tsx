import { CANAL_URL, idDoCanal, urlAoVivo, urlUltimosVideos } from "@/lib/youtube";

export const dynamic = "force-dynamic";
export const metadata = { title: "Web TV | Bahia Web TV" };

const quadro = { width: "100%", aspectRatio: "16 / 9", border: 0, background: "#000" } as const;

export default function Tv() {
  const id = idDoCanal();
  return (
    <>
      <h1>Web TV</h1>
      <p><a className="botao" href={CANAL_URL} rel="noopener noreferrer">▶ Assistir no YouTube</a></p>
      {id ? (
        <>
          <h2>Ao vivo</h2>
          <iframe
            title="Transmissão ao vivo da Bahia Web TV"
            src={urlAoVivo(id)}
            style={quadro}
            allow="accelerometer; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
          <p><small>Quando não houver transmissão, o quadro fica sem imagem. Veja os vídeos abaixo.</small></p>
          <h2>Últimos vídeos</h2>
          <iframe
            title="Últimos vídeos da Bahia Web TV"
            src={urlUltimosVideos(id)}
            style={quadro}
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </>
      ) : (
        <p>Os vídeos e as transmissões ao vivo aparecerão aqui em breve.</p>
      )}
      <p><a href={CANAL_URL} rel="noopener noreferrer">Ver o canal no YouTube</a></p>
    </>
  );
}
