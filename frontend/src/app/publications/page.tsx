import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("publications");

export default function PublicationsPage() {
  return <EntryPage page="publications" />;
}
