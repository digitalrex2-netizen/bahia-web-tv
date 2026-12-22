import { respostaFeedSecao } from "@/lib/feed-secao";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ slug: string }> }) {
  return respostaFeedSecao("territorio", (await params).slug);
}
