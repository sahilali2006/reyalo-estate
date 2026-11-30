import { PropertyDetails } from "@/components/PropertyDetails";

export default async function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <PropertyDetails id={id} />;
}
