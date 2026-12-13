import { Header } from "@/components/header";
import { Demo, Features, FinalCta, Footer, Hero, HowItWorks, Plans } from "@/components/sections";

export default function Home() {
  return (
    <>
      <Header />
      <main className="overflow-x-clip">
        <Hero />
        <Demo />
        <HowItWorks />
        <Features />
        <Plans />
        <FinalCta />
      </main>
      <Footer />
    </>
  );
}
