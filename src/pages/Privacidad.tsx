import StaticPageLayout from "@/components/StaticPageLayout";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Privacidad = () => {
  const { settings } = useSiteSettings();
  const content = settings.pages.privacidad;
  const body = settings.legal.privacidad || content.body;
  return <StaticPageLayout title={content.title} intro={content.intro} body={body} />;
};

export default Privacidad;
