import PaidUserGuard from "@/components/PaidUserGuard";
import MockupTool from "@/components/MockupTool";
import AppHeader from "@/components/AppHeader";

export default function AppPage() {
  return (
    <PaidUserGuard>
      <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
        <AppHeader />
        <MockupTool />
      </div>
    </PaidUserGuard>
  );
}
