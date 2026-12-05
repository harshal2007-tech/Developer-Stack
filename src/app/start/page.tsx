import { redirect } from "next/navigation";

/** The beginner guide was merged into the Learning Hub. */
export default function StartPage() {
  redirect("/learn");
}
