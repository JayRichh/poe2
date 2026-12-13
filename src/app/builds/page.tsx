import { BuildStats } from "~/components/builds/BuildStats";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";
import { DATA_VERSION } from "~/config/game-version";

const faq = [
  {
    question: "Where does the build data come from?",
    answer:
      "From one saved snapshot of the top 1000 players in each Early Access ladder (Standard, Hardcore, SSF and HC SSF), taken on February 27, 2025 during game version 0.1.x. It has not been refreshed since, because no allowed source publishes the ladder.",
  },
  {
    question: "Is this the current meta?",
    answer:
      "No. It predates every league since 0.2.0 and the 1.0 full release, and it has no Huntress, Druid, Duelist or Shadow ascendancies. Read it as a record of the first Early Access ladders.",
  },
];

export default function BuildsPage() {
  return (
    <main>
      <Container className="px-6 md:px-8 lg:px-10 max-w-7xl py-8 mt-4">
        <div className="space-y-8">
          <header className="space-y-4">
            <Text
              as="h1"
              variant="h2"
              className="tracking-tight mb-2 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent"
            >
              Early Access Ladder Archive: Class Distribution
            </Text>
            <Text variant="body-lg" className="text-xl text-muted-foreground leading-relaxed">
              Class distribution among the top 1000 players in each ladder on February 27, 2025, during
              Early Access (game version 0.1.x). This is an archive, not the current meta.
            </Text>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="px-2 py-1 bg-background/95 border border-border/50 rounded">
                Archived snapshot
              </span>
              <span className="px-2 py-1 bg-background/95 border border-border/50 rounded">
                Standard, Hardcore, SSF, HC SSF
              </span>
              <span className="px-2 py-1 bg-primary/10 text-primary font-medium rounded">
                Game version {DATA_VERSION.builds}
              </span>
            </div>
          </header>

          <section className="p-6 rounded-lg bg-background/95 border border-border/50">
            <Text variant="h3" className="mb-4">What this snapshot covers</Text>
            <Text variant="body" className="text-muted-foreground">
              The charts below show which ascendancies were most represented among the top 1000
              players when this snapshot was captured. Classes added later (Huntress, Druid, Duelist
              and Shadow) are absent because they did not exist yet.
            </Text>
          </section>

          <BuildStats />

          <Faq items={faq} />
        </div>
      </Container>
    </main>
  );
}
