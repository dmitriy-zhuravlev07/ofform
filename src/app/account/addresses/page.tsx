import { redirect } from "next/navigation";

/** Addresses moved to the details */
export default function Page() {
  redirect("/account/settings#addresses");
}
