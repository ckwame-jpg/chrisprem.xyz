import LatencyGlobe from "@/components/LatencyGlobe";
import Footer from "@/components/os/Footer";
import SiteNav from "@/components/os/SiteNav";

export const metadata = {
  title: "Latency globe · chrisprem.xyz",
  description:
    "Representative round-trip times to the habitual-habits API from 9 cities on a 3D globe - plus your own RTT, measured live from your browser.",
  alternates: { canonical: "/playground/latency" },
};

export default function LatencyPage() {
  return (
    <>
      <SiteNav />
      <main className="shell" id="main">
        <LatencyGlobe />
      </main>
      <Footer />
    </>
  );
}
