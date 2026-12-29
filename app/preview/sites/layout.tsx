import { Suspense } from "react";
import { SiteRoot } from "@/components/preview/site-lang";

/* Category sample sites. Each page brings its own header and footer, like a real site of that kind. */
export default function SitesLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense>
      <SiteRoot>{children}</SiteRoot>
    </Suspense>
  );
}
