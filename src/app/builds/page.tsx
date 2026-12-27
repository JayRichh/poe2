import { BuildStats } from "~/components/builds/BuildStats";
import { Faq } from "~/components/seo/Faq";
import { Container } from "~/components/ui/Container";
import { Text } from "~/components/ui/Text";

import { loadBuilds } from "~/lib/builds/load-builds";

// Matches the six-hour fetch cache in src/lib/poe-ninja.ts.
export const revalidate = 21600;

const faq = [
  {
    question: "Where does the build data come from?",
    answer:
      "From poe.ninja's build index. It counts the characters poe.ninja has indexed in each league of the current season (softcore, hardcore, SSF and HC SSF) and shows the share of each ascendancy. The page refreshes about every six hours.",
  },
  {
    question: "Is this the official top 1000 ladder?",
    answer:
      "No. The official ladder cannot be read by this site. These are shares among all characters poe.ninja has indexed, and poe.ninja lists just the most played ascendancies, so the percentages do not add up to 100.",
  },
  {
    question: "Is this the current meta?",
    answer:
      "It is a current popularity count, not a strength ranking. A popular ascendancy is not necessarily the best one; check a class's page for what it does.",
  },
];

export default async function BuildsPage() {
  const data = await loadBuilds();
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
              PoE2 Ascendancy Popularity: Class Distribution
            </Text>
            <Text variant="body-lg" className="text-xl text-muted-foreground leading-relaxed">
              Which ascendancies players are running in the {data.season} league, from the characters
              poe.ninja has indexed.
            </Text>
          </header>

          <section className="p-6 rounded-lg bg-background/95 border border-border/50">
            <Text variant="h3" className="mb-4">What this shows</Text>
            <Text variant="body" className="text-muted-foreground">
              The share of each ascendancy among characters poe.ninja has indexed, not the official top
              1000 ladder. poe.ninja lists only the most played ascendancies, so each league's shares
              add up to less than 100%. Popularity is not strength.
            </Text>
          </section>

          <BuildStats data={data} />

          <Faq items={faq} />
        </div>
      </Container>
    </main>
  );
}
