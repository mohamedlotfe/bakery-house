import { landing } from "@/views/pages";

export const metadata = landing.meta("en");
export default function Page() {
  return <landing.Page locale="en" />;
}
