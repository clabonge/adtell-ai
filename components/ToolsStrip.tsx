import { Container, Kicker } from "@/components/ui";
import { toolsStrip } from "@/content/tools";

export function ToolsStrip() {
  return (
    <section id="tools-you-already-use" className="scroll-mt-28 border-t border-line">
      <Container className="py-10 sm:py-12">
        <Kicker>{toolsStrip.kicker}</Kicker>
        <h2 className="mt-3 max-w-3xl font-serif text-3xl tracking-tight sm:text-4xl">
          {toolsStrip.title}
        </h2>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-quiet">{toolsStrip.lede}</p>
        <ul className="mt-6 flex flex-wrap gap-3">
          {toolsStrip.tools.map((tool) => (
            <li key={tool} className="border border-line px-4 py-2 text-sm text-ivory">
              {tool}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
