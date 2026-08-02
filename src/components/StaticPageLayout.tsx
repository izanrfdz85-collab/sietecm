import { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/** Convierte un texto plano en párrafos (separados por líneas vacías o saltos). */
export const toParagraphs = (text: string): string[] =>
  text
    .split(/\n\s*\n|\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const StaticPageLayout = ({
  title,
  intro,
  body,
  children,
  width = "max-w-3xl",
}: {
  title: string;
  intro?: string;
  body?: string;
  children?: ReactNode;
  width?: string;
}) => (
  <div className="min-h-screen bg-background">
    <Navbar />
    <main className={`shell py-28 ${width}`}>
      <h1 className="text-h1 md:text-h1-lg">{title}</h1>
      {intro && <p className="prose-museo mt-5 text-body text-muted-foreground md:text-body-lg">{intro}</p>}
      {body && (
        <div className="prose-museo mt-8 space-y-5 text-body text-muted-foreground">
          {toParagraphs(body).map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      )}
      {children && <div className="mt-10">{children}</div>}
    </main>
    <Footer />
  </div>
);

export default StaticPageLayout;
