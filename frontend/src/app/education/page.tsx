import EntryPage from "@/components/ui/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("education");

export default function EducationPage() {
  return <EntryPage page="education" section="education" />;
}
