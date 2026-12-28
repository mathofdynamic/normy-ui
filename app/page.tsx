import { Hub } from "@/components/site/hub";
import { lookCss } from "@/components/site/looks";

const LOOK_CSS = lookCss();

export default function Home() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: LOOK_CSS }} />
      <Hub />
    </>
  );
}
