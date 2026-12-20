import { PaginaSecao } from "../../secao";
export const dynamic = "force-dynamic";
export default async function P({ params }: { params: Promise<{ slug: string }> }) {
  return <PaginaSecao tipo="territorio" slug={(await params).slug} />;
}
