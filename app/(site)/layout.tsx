import { LaunchScreen } from "@/components/Launch";
import ScrollProgress from "@/components/Navbar/ScrollProgress";
import "./studio.css";
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <LaunchScreen />
      <ScrollProgress />
      {children}
    </>
  );
}
