import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("experience");

export default function ExperiencePage() {
  return <EntryPage page="experience" />;
}
