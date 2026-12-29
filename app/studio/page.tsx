import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { StudioWorkspace } from '@/components/studio/StudioWorkspace';

export default function StudioPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#090B0D] text-[#F3F5F4]">
      <Navbar />
      <StudioWorkspace />
      <Footer />
    </div>
  );
}
