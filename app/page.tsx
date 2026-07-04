import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import Courses from "@/components/Course";
import About from "@/components/About";
import Contact from "@/components/Contact";

export default function Home() {
  return (
    <main className="bg-slate-950 min-h-screen">
      <Navbar />
      <Hero />
      <Courses />
      <About/>
      <Contact/>
    </main>
  );
}