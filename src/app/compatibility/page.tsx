import { redirect } from "next/navigation";

/** Compatibility now lives inside Compare & Compatibility. */
export default async function CompatibilityPage({ searchParams }: PageProps<"/compatibility">) {
  const params = await searchParams;
  const tools = typeof params.tools === "string" ? params.tools : "";
  redirect(`/compare?mode=compatibility${tools ? `&tools=${encodeURIComponent(tools)}` : ""}`);
}
