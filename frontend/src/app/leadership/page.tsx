import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("leadership");

export default function LeadershipPage() {
  return <EntryPage page="leadership" />;
}
