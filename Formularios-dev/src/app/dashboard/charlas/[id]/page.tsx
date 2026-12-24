import { notFound } from "next/navigation";
import { ListaAsistenciaView } from "@/components/features/charlas/presentation/components/ListaAsistenciaView";

export default async function ListaDeAsistenciaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/.test(id)) notFound();
  return <ListaAsistenciaView id={id} />;
}
