import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Projects from '../components/sections/Projects';
// AIShowcase gated via ShowcaseGate client component
import Skills from '../components/sections/Skills';
import Experience from '../components/sections/Experience';
import Certifications from '../components/sections/Certifications';
import BlogPreview from '../components/sections/BlogPreview';
import Testimonials from '../components/sections/Testimonials';
import Contact from '../components/sections/Contact';
import { HashScroll } from '../components/util/HashScroll';
import { ShowcaseGate } from '../components/util/ShowcaseGate';

export default function Home() {
  return (
    <>
      <HashScroll />
      <Hero />
      <About />
      <Projects />
      {/* AIShowcase hidden behind gate */}
      <ShowcaseGate />
      <Skills />
      <Certifications />
      <Experience />
      <BlogPreview />
      <Testimonials />
      <Contact />
    </>
  );
}
