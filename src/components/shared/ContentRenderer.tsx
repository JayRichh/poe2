"use client";

import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

import Image from "next/image";
import Link from "next/link";

import { Text } from "~/components/ui/Text";

import { generateSlug } from "~/utils/slug";

import type { ContentBlockFields, ContentSection, RelatedContent } from "~/lib/shared/types";

/** Paragraphs, or numbered steps when the block asks for them; then its table, if any (PD.15). */
function ContentBlock({ content, steps, table }: { content: string[] } & ContentBlockFields) {
  return (
    <>
      {steps ? (
        <ol className="list-decimal space-y-2 pl-6 marker:font-semibold marker:text-primary">
          {content.map((text, i) => (
            <li key={i} className="leading-relaxed pl-1">
              {text}
            </li>
          ))}
        </ol>
      ) : (
        content.map((text, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="leading-relaxed"
          >
            {text}
          </motion.p>
        ))
      )}
      {table && (
        <div className="not-prose mt-6 overflow-x-auto rounded-lg border border-border/50">
          <table className="w-full min-w-[32rem] text-left text-sm">
            <caption className="px-4 py-2 text-left text-sm font-semibold text-foreground">
              {table.caption}
            </caption>
            <thead className="bg-primary/5 text-foreground">
              <tr>
                {table.columns.map((column) => (
                  <th key={column} scope="col" className="px-4 py-2 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50 text-foreground/90">
              {table.rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((cell, i) =>
                    i === 0 ? (
                      <th key={i} scope="row" className="px-4 py-2 font-medium text-foreground">
                        {cell}
                      </th>
                    ) : (
                      <td key={i} className="px-4 py-2 align-top">
                        {cell}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

interface ContentRendererProps {
  sections: ContentSection[];
  relatedContent?: RelatedContent[];
  /** First section title is the page title (mechanics); otherwise the page supplies its own h1. */
  titleAsH1?: boolean;
}

export function ContentRenderer({ sections, relatedContent, titleAsH1 }: ContentRendererProps) {
  const anchor = (section: { id?: string; title: string }) => section.id ?? generateSlug(section.title);
  // The first section is the page top, so the list starts with its subsections.
  const toc = sections.flatMap((section, i) => [...(i > 0 ? [section] : []), ...(section.subsections ?? [])]);
  return (
    <div className="w-full min-h-0 overflow-y-auto">
      <div className="max-w-6xl mx-auto space-y-12 pb-12">
        {/* #34: mechanics pages list their sections; the first section is the page top. */}
        {titleAsH1 && toc.length > 1 && (
          <nav aria-label="On this page" className="rounded-lg border border-border/60 p-4">
            <p className="mb-2 text-sm font-semibold text-foreground/70">On this page</p>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
              {toc.map((section) => (
                <li key={anchor(section)}>
                  <a href={`#${anchor(section)}`} className="text-primary hover:underline">
                    {section.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        {/* Main Content */}
        <motion.div
          className="space-y-16"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {sections.map((section, index) => (
            <motion.section
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              // Anchor for the page's section list; the guide page builds the same slug (PD.35).
              id={anchor(section)}
              className="relative scroll-mt-48"
            >
              {/* Section Header */}
              <div className="mb-12">
                <Text as={titleAsH1 && index === 0 ? "h1" : "h2"} variant="h2" className="text-3xl font-bold tracking-tight">
                  <a href={`#${anchor(section)}`} className="hover:underline">
                    {section.title}
                  </a>
                </Text>
                <div className="mt-1 h-1 w-20 bg-primary/50 rounded-full" />
              </div>

              {/* Main Section Content */}
              <div className="grid gap-8 lg:grid-cols-2 min-h-0">
                <div className="prose prose-invert max-w-none min-h-0">
                  <ContentBlock content={section.content} steps={section.steps} table={section.table} />
                </div>

                {section.image && (
                  <div className="relative h-[300px] lg:h-auto rounded-lg overflow-hidden">
                    <Image
                      src={section.image.src}
                      alt={section.image.alt}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 50vw"
                    />
                  </div>
                )}
              </div>

              {/* Subsections */}
              {section.subsections && (
                <div className="mt-16 grid gap-12">
                  {section.subsections.map((subsection, subIndex) => (
                    <motion.div
                      key={subIndex}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: subIndex * 0.1 }}
                      id={anchor(subsection)}
                      className="scroll-mt-48 bg-accent/5 rounded-xl p-8 border border-border/50 min-h-0"
                    >
                      <Text variant="h3" className="text-xl font-semibold mb-6">
                        <a href={`#${anchor(subsection)}`} className="hover:underline">
                          {subsection.title}
                        </a>
                      </Text>

                      <div className="grid gap-8 lg:grid-cols-2 min-h-0">
                        <div className="prose prose-invert max-w-none min-h-0">
                          <ContentBlock
                            content={subsection.content}
                            steps={subsection.steps}
                            table={subsection.table}
                          />
                        </div>

                        {subsection.image && (
                          <div className="relative h-[250px] lg:h-auto rounded-lg overflow-hidden">
                            <Image
                              src={subsection.image.src}
                              alt={subsection.image.alt}
                              fill
                              className="object-cover"
                              sizes="(max-width: 768px) 100vw, 50vw"
                            />
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.section>
          ))}
        </motion.div>

        {/* Related Content */}
        {relatedContent && relatedContent.length > 0 && (
          <motion.section
            className="mt-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Text variant="h2" className="text-2xl font-bold mb-8">
              Related Content
            </Text>
            <div className="grid gap-6 sm:grid-cols-2">
              {relatedContent.map((content, index) => (
                <Link key={index} href={content.href} className="group">
                  <motion.div
                    className="bg-background rounded-xl border border-border/50 overflow-hidden p-6
                             hover:border-primary/50 transition-all duration-300"
                    whileHover={{ y: -2, scale: 1.01 }}
                  >
                    <Text className="font-semibold text-lg group-hover:text-primary transition-colors">
                      {content.title}
                    </Text>
                    <Text className="mt-2 text-sm text-foreground/70">{content.description}</Text>
                    <div className="flex items-center gap-2 mt-4 text-xs text-primary uppercase tracking-wider">
                      <span>
                        {content.type === "guide" ? "Guide" : content.type === "tool" ? "Tool" : "Game Mechanic"}
                      </span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </motion.div>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
