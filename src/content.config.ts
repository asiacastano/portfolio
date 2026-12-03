import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

/*
  A project page is a list of blocks. Each block maps to one layout in the
  template (see src/components/project/). Any image can be left out: the page
  then shows a labelled placeholder, so missing material is visible in review.
*/

const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: ({ image }) => {
    const media = z.object({
      src: image().optional(),
      alt: z.string().default(""),
      // Shown in the placeholder when src is missing
      note: z.string().optional(),
      // Optional muted loop; the image becomes its poster
      video: z.string().optional(),
      // YouTube video ID: plays muted, looped, without player controls
      youtube: z.string().optional(),
      // Embed URL (e.g. a LinkedIn post) and its width / height ratio
      embed: z.string().optional(),
      embedRatio: z.string().default("504 / 399"),
      // Visible part of the embed, e.g. "9 / 16" to show only a vertical video
      embedCrop: z.string().optional(),
      // Soft shadow that follows the shape (for cut-out images on transparent backgrounds)
      shadow: z.boolean().default(false),
      // In a "split" row: crop the image to the row height instead of showing it whole
      fill: z.boolean().default(false),
    });

    const point = z.object({ title: z.string(), text: z.string() });

    // Background of a block: white, the project colour, or a light tint of it
    const tone = z.enum(["default", "accent", "soft"]).default("default");

    const block = z.discriminatedUnion("type", [
      // Label on the left, lead sentence + paragraphs (and optional points) on the right
      z.object({
        type: z.literal("text"),
        tone,
        // Optional section number shown above the label, e.g. "01"
        number: z.string().optional(),
        label: z.string(),
        lead: z.string().optional(),
        // Short line under the lead, in italics
        tagline: z.string().optional(),
        body: z.array(z.string()).default([]),
        points: z.array(point).default([]),
        // Smaller headed paragraphs inside the same section
        subsections: z
          .array(
            z.object({
              // Optional stage number shown before the title, e.g. "01"
              number: z.string().optional(),
              title: z.string().optional(),
              // Short line under the title, in italics
              lead: z.string().optional(),
              // Paragraphs; **text** is shown in bold
              body: z.array(z.string()).default([]),
              points: z.array(point).default([]),
              // Titled items: title on its own line, text below
              items: z.array(point).default([]),
            }),
          )
          .default([]),
        // Highlighted takeaway at the end of the section
        decision: z.string().optional(),
        // Small print under the text, e.g. a source
        note: z.string().optional(),
      }),
      // Divider between the parts of a long case study
      z.object({
        type: z.literal("part"),
        tone: z.enum(["default", "accent", "soft"]).default("accent"),
        kicker: z.string(),
        title: z.string(),
        body: z.array(z.string()).default([]),
        note: z.string().optional(),
      }),
      // Diagram drawn in code (see src/components/project/diagrams/)
      z.object({
        type: z.literal("diagram"),
        tone,
        kind: z.enum(["marketplace", "positioning", "funnel", "backward", "pairs", "table"]),
        title: z.string().optional(),
        note: z.string().optional(),
        data: z.any(),
      }),
      // Images: full width, a pair, or one offset image with caption
      z.object({
        type: z.literal("media"),
        tone,
        layout: z.enum(["full", "pair", "offset", "center", "wide", "split", "gallery", "stagger", "trio"]).default("full"),
        items: z.array(media).min(1),
        caption: z.string().optional(),
        // Width of a "center" image, e.g. "80%"
        width: z.string().optional(),
      }),
      // Key decisions / initiatives: alternating text and image
      z.object({
        type: z.literal("features"),
        tone,
        label: z.string(),
        items: z.array(
          z.object({
            title: z.string(),
            body: z.array(z.string()),
            media: media.optional(),
            // Small secondary image (e.g. a tool's logo) shown over the main one
            logo: media.optional(),
            // Several small images (e.g. social posts) arranged in two offset columns
            gallery: z.array(media).optional(),
          }),
        ),
      }),
      // Results: a short list of concrete outcomes
      z.object({
        type: z.literal("results"),
        tone,
        label: z.string(),
        lead: z.string().optional(),
        items: z.array(z.string()),
      }),
    ]);

    return z.object({
      // ---- Home cover ----
      title: z.string(),
      category: z.string(),
      order: z.number(),
      cover: image(),
      coverAlt: z.string(),
      coverRatio: z.string().default("4 / 3"),
      coverTilt: z.number().default(0),
      coverOffset: z.number().default(0),
      draft: z.boolean().default(false),

      // ---- Project page ----
      // Client work / In-house / University project / Self-initiated concept
      type: z.string().default("[Type]"),
      // Project colour for the opening block and accent sections, plus its text colour
      accent: z.string().default("#1b1b1b"),
      accentInk: z.string().default("#ffffff"),
      // Background of "soft" blocks; defaults to a light tint of the accent
      accentSoft: z.string().optional(),
      // Second brand colour for highlights (decision lines, diagram emphasis)
      highlight: z.string().optional(),
      headline: z.string().optional(),
      summary: z.string(),
      seoDescription: z.string().optional(),
      meta: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
      inShort: z.array(z.object({ label: z.string(), text: z.string() })).default([]),
      hero: media.optional(),
      blocks: z.array(block).default([]),
    });
  },
});

export const collections = { projects };
