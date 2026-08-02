import StaticPageLayout from "@/components/StaticPageLayout";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const SobreNosotros = () => {
  const { settings } = useSiteSettings();
  const content = settings.pages.sobreNosotros;
  return <StaticPageLayout title={content.title} intro={content.intro} body={content.body} />;
};

export default SobreNosotros;
