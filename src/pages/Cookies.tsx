import StaticPageLayout from "@/components/StaticPageLayout";
import { useSiteSettings } from "@/hooks/useSiteSettings";

const Cookies = () => {
  const { settings } = useSiteSettings();
  const content = settings.pages.cookies;
  const body = settings.legal.cookies || content.body;
  return <StaticPageLayout title={content.title} intro={content.intro} body={body} />;
};

export default Cookies;
