import { Text } from "~/components/ui/Text";

import { generateSlug } from "~/utils/slug";

interface MechanicContentProps {
  sections: {
    title: string;
    content: string[];
    subsections?: {
      title: string;
      content: string[];
    }[];
  }[];
}

export function MechanicContent({ sections }: MechanicContentProps) {
  // #34: each section has an id from its title, a link to itself and an entry in "On this page".
  return (
    <div className="space-y-12">
      {sections.length > 1 && (
        <nav aria-label="On this page" className="rounded-lg border border-border/60 p-4">
          <Text
            variant="h2"
            className="mb-2 text-sm font-semibold uppercase tracking-wide text-foreground/70"
          >
            On this page
          </Text>
          <ul className="space-y-1 text-sm">
            {sections.map((section) => (
              <li key={section.title}>
                <a
                  href={`#${generateSlug(section.title)}`}
                  className="text-primary hover:underline"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {sections.map((section, index) => (
        <section key={index} id={generateSlug(section.title)} className="scroll-mt-24 space-y-6">
          <Text variant="h2" className="text-2xl font-bold">
            <a href={`#${generateSlug(section.title)}`} className="hover:underline">
              {section.title}
            </a>
          </Text>

          <div className="space-y-4 text-foreground/90">
            {section.content.map((text, i) => (
              <p key={i} className="leading-relaxed">
                {text}
              </p>
            ))}
          </div>

          {section.subsections && (
            <div className="space-y-8 mt-8 pl-6">
              {section.subsections.map((subsection, subIndex) => (
                <div key={subIndex} className="space-y-4">
                  <Text variant="h3" className="text-xl font-semibold">
                    {subsection.title}
                  </Text>
                  <div className="space-y-3 text-foreground/90">
                    {subsection.content.map((text, i) => (
                      <p key={i} className="leading-relaxed">
                        {text}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
