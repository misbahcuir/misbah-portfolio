import EntryPage from "@/components/ui/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("leadership");

export default function LeadershipPage() {
  return <EntryPage page="leadership" section="leadership" />;
}
