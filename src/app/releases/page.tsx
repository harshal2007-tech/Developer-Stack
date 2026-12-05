import { redirect } from "next/navigation";

/** Release tracking now lives in Open Source Explorer, which already shows live releases. */
export default function ReleasesPage() {
  redirect("/open-source");
}
