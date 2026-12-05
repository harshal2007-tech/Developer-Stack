import { redirect } from "next/navigation";

/** Build-vs-buy guidance now sits with Compare & Compatibility. */
export default function BuildVsBuyPage() {
  redirect("/compare");
}
