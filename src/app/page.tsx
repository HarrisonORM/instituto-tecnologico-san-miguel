import { Landing } from "@/components/landing";
export default async function HomePage({ searchParams }: { searchParams: Promise<{ programa?: string }> }) {
  const { programa } = await searchParams;
  return <Landing key={programa ?? "software"} initialProgram={programa} />;
}
