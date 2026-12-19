import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("recognition");

export default function RecognitionPage() {
  return <EntryPage page="recognition" />;
}
