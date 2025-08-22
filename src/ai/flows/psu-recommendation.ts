'use server';

/**
 * @fileOverview An AI agent for recommending PSU wattage based on PC components.
 *
 * - recommendPsu - A function that handles the PSU recommendation process.
 * - RecommendPsuInput - The input type for the recommendPsu function.
 * - RecommendPsuOutput - The return type for the recommendPsu function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RecommendPsuInputSchema = z.object({
  processorBrand: z.enum(['Intel', 'Ryzen', 'Apple']).describe('The brand of the processor.'),
  generation: z.string().describe('The generation of the processor (e.g., Intel 10th Gen, Ryzen 5000 series, Apple M1).'),
  ramSize: z.string().optional().describe('The size of the RAM (e.g., 8GB, 16GB, 32GB).'),
  caseType: z.enum(['Mid Tower', 'Full Tower', 'Mini ITX']).describe('The type of the housing/case.'),
  graphicsCard: z.string().optional().describe('The graphics card (optional).'),
  storageType: z.enum(['SSD', 'HDD']).optional().describe('The type of storage.'),
  refreshRate: z.string().optional().describe('The refresh rate of the display (for Apple builds).'),
  speed: z.string().optional().describe('The speed profile (for Apple builds).'),
});
export type RecommendPsuInput = z.infer<typeof RecommendPsuInputSchema>;

const RecommendPsuOutputSchema = z.object({
  wattageRecommendation: z.string().describe('The recommended PSU wattage for the build.'),
});
export type RecommendPsuOutput = z.infer<typeof RecommendPsuOutputSchema>;

export async function recommendPsu(input: RecommendPsuInput): Promise<RecommendPsuOutput> {
  return recommendPsuFlow(input);
}

const prompt = ai.definePrompt({
  name: 'recommendPsuPrompt',
  input: {schema: RecommendPsuInputSchema},
  output: {schema: RecommendPsuOutputSchema},
  prompt: `You are an expert PC builder. Based on the selected components, recommend an appropriate PSU wattage for the PC build.
  If the processor is an Apple chip, note that it is very power efficient and recommend a lower wattage PSU accordingly.

  Consider the following components:
  Processor Brand: {{{processorBrand}}}
  Generation: {{{generation}}}
  RAM Size: {{{ramSize}}}
  Case Type: {{{caseType}}}
  Graphics Card: {{{graphicsCard}}}
  Storage Type: {{{storageType}}}
  Refresh Rate: {{{refreshRate}}}
  Speed: {{{speed}}}

  Provide a recommendation for the PSU wattage, considering that a safety margin is preferred to ensure stable operation and future upgrades.
  Do not include the phrase "PSU Wattage Recommendation:" in the message, just the wattage (e.g. 650W).`,
});

const recommendPsuFlow = ai.defineFlow(
  {
    name: 'recommendPsuFlow',
    inputSchema: RecommendPsuInputSchema,
    outputSchema: RecommendPsuOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
