import EntryPage from "@/components/ui/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("publications");

export default function PublicationsPage() {
  return <EntryPage page="publications" section="publication" />;
}
