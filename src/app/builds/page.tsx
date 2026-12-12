import { BuildStats } from "~/components/builds/BuildStats";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";
import { DATA_VERSION } from "~/config/game-version";

const faq = [
  {
    question: "Where does the build data come from?",
    answer:
      "From a saved snapshot of the top 1000 players in each ladder: Standard, Hardcore, SSF and HC SSF. The snapshot date is shown with the charts.",
  },
  {
    question: "Is this the current meta?",
    answer:
      "It shows the meta as of the snapshot date. The Path of Exile 2 meta shifts every league, so treat older snapshots as a historical record rather than the current meta.",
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
              POE2 Meta Builds & Class Statistics
            </Text>
            <Text variant="body-lg" className="text-xl text-muted-foreground leading-relaxed">
              Class distribution among the top 1000 players in each ladder, drawn from a saved ladder
              snapshot. See the snapshot date below for how current this data is.
            </Text>
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="px-2 py-1 bg-background/95 border border-border/50 rounded">
                Ladder Snapshot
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
            <Text variant="h3" className="mb-4">Class Distribution Snapshot</Text>
            <Text variant="body" className="text-muted-foreground">
              The charts below show which ascendancies were most represented among the top 1000
              players when this ladder snapshot was captured. The Path of Exile 2 meta shifts every
              league, so treat older snapshots as a historical record rather than the current meta.
            </Text>
          </section>

          <BuildStats />

          <section className="p-6 rounded-lg bg-background/95 border border-border/50">
            <Text variant="h3" className="mb-4">Build Performance Analysis</Text>
            <Text variant="body" className="text-muted-foreground">
              Our statistics are derived from the top 1000 players across Standard, Hardcore, SSF,
              and HC SSF leagues, showing which builds led each ladder when the snapshot was taken.
            </Text>
          </section>

          <Faq items={faq} />
        </div>
      </Container>
    </main>
  );
}
