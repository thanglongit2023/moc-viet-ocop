import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const productsCollection = defineCollection({
  // Using the new glob loader from Astro Content Layer
  loader: glob({ pattern: '**/*.md', base: './src/content/products' }),
  schema: z.object({
    name: z.string(),
    description: z.string(),
    price: z.number(),
    unit: z.string(),
    image: z.string().optional(),
    featured: z.boolean().default(false),
    usp: z.array(z.string()).default([]),
    story: z.string().optional(),
  }),
});

export const collections = {
  products: productsCollection,
};
