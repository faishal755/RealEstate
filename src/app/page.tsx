import Nav from "@/components.tsx/Nav";
import PublicHome from "@/components.tsx/PublicHome";
import Footer from "@/components.tsx/Footer";

export default function Home() {
  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col">
      <Nav />
      <main className="flex-1">
        <PublicHome />
      </main>
      <Footer />
    </div>
  );
}
