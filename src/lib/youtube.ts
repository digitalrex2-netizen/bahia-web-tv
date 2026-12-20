export const CANAL_URL = "https://www.youtube.com/@bahiawebtv3468";

const FORMATO_ID = /^UC[\w-]{22}$/;

export function idDoCanal(): string | null {
  const id = process.env.YOUTUBE_CHANNEL_ID?.trim() ?? "";
  return FORMATO_ID.test(id) ? id : null;
}

export function urlAoVivo(id: string): string {
  return `https://www.youtube-nocookie.com/embed/live_stream?channel=${id}`;
}

// A lista "uploads" de um canal tem o mesmo código, trocando UC por UU.
export function urlUltimosVideos(id: string): string {
  return `https://www.youtube-nocookie.com/embed/videoseries?list=UU${id.slice(2)}`;
}
