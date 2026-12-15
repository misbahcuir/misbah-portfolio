import HeroStage from "@/components/home/HeroStage";
import HomeBlocks from "@/components/home/HomeBlocks";
import { getContent } from "@/lib/getContent";

export default async function Home() {
  const content = await getContent();
  return (
    <main>
      <HeroStage hero={content.home.hero} fullName={content.site.name} cv={content.site.file} />
      <HomeBlocks content={content} />
    </main>
  );
}
