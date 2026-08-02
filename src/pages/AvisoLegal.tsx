import StaticPageLayout from "@/components/StaticPageLayout";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const AvisoLegal = () => {
  const { settings } = useSiteSettings();
  const content = settings.pages.avisoLegal;
  const body = settings.legal.avisoLegal || content.body;
  return <StaticPageLayout title={content.title} intro={content.intro} body={body} />;
};

export default AvisoLegal;
