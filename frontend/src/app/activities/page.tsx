import EntryPage from "@/components/pages/EntryPage";
import { pageMetadata } from "@/lib/getContent";

export const generateMetadata = () => pageMetadata("activities");

export default function ActivitiesPage() {
  return <EntryPage page="activities" />;
}
