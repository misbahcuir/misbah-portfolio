import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("education");

export default function EducationPage() {
  return <EntryPage page="education" />;
}
