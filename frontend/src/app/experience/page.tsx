import EntryPage from "@/components/ui/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("experience");

export default function ExperiencePage() {
  return <EntryPage page="experience" section="experience" />;
}
