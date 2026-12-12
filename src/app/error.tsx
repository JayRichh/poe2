"use client";

import Link from "next/link";

import { Button } from "~/components/ui/Button";
import { Container } from "~/components/ui/Container";
import { GradientBackground } from "~/components/ui/GradientBackground";
import { Text } from "~/components/ui/Text";

import { BUILD_LINKS, CALCULATOR_LINKS } from "~/config/nav";

const TOOL_LINKS = [...BUILD_LINKS, ...CALCULATOR_LINKS];

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <>
      <GradientBackground />
      <Container className="min-h-screen flex items-center justify-center">
        <div className="max-w-md w-full space-y-6 text-center">
          <div className="space-y-2">
            <Text as="h1" variant="h1" className="text-4xl font-bold">
              Something went wrong
            </Text>
            <Text className="text-foreground/70">
              This page could not load. Try again, or open one of the tools below.
            </Text>
          </div>

          <div className="flex justify-center gap-4">
            <Button onClick={reset}>Try again</Button>
            <Button variant="outline" onClick={() => (window.location.href = "/")}>
              Go home
            </Button>
          </div>

          <nav aria-label="Tools">
            <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
              {TOOL_LINKS.map(({ id, href, label }) => (
                <li key={id}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Raw error text is for developers only; production users see the plain message (PD.13). */}
          {process.env.NODE_ENV === "development" && (
            <div className="mt-4 p-4 bg-background/40 backdrop-blur-sm rounded-lg border-2 border-border/50 text-left">
              <Text className="text-sm font-mono text-foreground/60 break-words">
                {error.message}
                {error.digest && ` (digest ${error.digest})`}
              </Text>
            </div>
          )}
        </div>
      </Container>
    </>
  );
}
