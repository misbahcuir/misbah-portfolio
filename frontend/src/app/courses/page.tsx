import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("courses");

export default function CoursesPage() {
  return <EntryPage page="courses" />;
}
