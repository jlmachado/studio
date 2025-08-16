'use server';
/**
 * @fileOverview A Genkit flow to generate a bet slip image.
 *
 * - generateBetSlip - A function that handles the image generation process.
 * - BetSlipInput - The input type for the generateBetSlip function.
 * - BetSlipOutput - The return type for the generateBetSlip function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import * as toImage from 'html-to-image';

const BetSlipInputSchema = z.object({
  pouleId: z.string().describe('The unique ID for the bet slip (poule).'),
  userName: z.string().describe('The name of the user placing the bet.'),
  createdAt: z.string().describe('The ISO 8601 timestamp of when the bet was created.'),
  contests: z.array(z.string()).describe('A list of contests the bet applies to.'),
  bets: z.array(z.object({
    type: z.string().describe('The type of bet (e.g., Milhar, Grupo).'),
    prizeRange: z.string().describe('The prize range (e.g., 1-5).'),
    number: z.string().describe('The number(s) bet on.'),
    amount: z.number().describe('The amount for this specific bet line.'),
  })).describe('An array of individual bets on the slip.'),
  totalAmount: z.number().describe('The total amount for the entire slip.'),
  logoUrl: z.string().optional().describe('An optional URL for the company logo.'),
});
export type BetSlipInput = z.infer<typeof BetSlipInputSchema>;

const BetSlipOutputSchema = z.object({
  imageDataUrl: z.string().describe("The generated bet slip image as a PNG data URI."),
});
export type BetSlipOutput = z.infer<typeof BetSlipOutputSchema>;

export async function generateBetSlip(input: BetSlipInput): Promise<BetSlipOutput> {
  return generateBetSlipFlow(input);
}


const generateBetSlipFlow = ai.defineFlow(
  {
    name: 'generateBetSlipFlow',
    inputSchema: BetSlipInputSchema,
    outputSchema: BetSlipOutputSchema,
  },
  async (input) => {
    
    const formattedDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(input.createdAt));

    const slipHtml = `
      <div style="
        font-family: 'Roboto Mono', monospace;
        background-color: #ffffff;
        color: #000000;
        padding: 20px;
        width: 350px;
        border: 1px solid #ccc;
        border-radius: 8px;
      ">
        <div style="text-align: center; margin-bottom: 15px;">
          ${input.logoUrl ? `<img src="${input.logoUrl}" alt="Logo" style="max-height: 50px; margin-bottom: 10px;" />` : `<h1 style="font-size: 24px; font-weight: bold; margin: 0;">BET LOTERIA</h1>`}
          <p style="margin: 0; font-size: 12px;">Comprovante de Aposta</p>
        </div>
        <div style="font-size: 12px; border-bottom: 1px dashed #999; padding-bottom: 10px; margin-bottom: 10px;">
          <p style="margin: 2px 0;"><strong>Poule:</strong> ${input.pouleId}</p>
          <p style="margin: 2px 0;"><strong>Data:</strong> ${formattedDate}</p>
          <p style="margin: 2px 0;"><strong>Cliente:</strong> ${input.userName}</p>
        </div>
        <div style="margin-bottom: 10px;">
            <p style="margin: 2px 0; font-weight: bold;">CONCURSOS:</p>
            ${input.contests.map(c => `<p style="margin: 2px 0; font-size: 12px;">- ${c}</p>`).join('')}
        </div>
        <div style="border-top: 1px solid #000; border-bottom: 1px solid #000; padding: 5px 0;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; font-weight: bold; font-size: 11px; text-align: center;">
                <span>TIPO</span>
                <span>NÚMERO</span>
                <span>PRÊMIO</span>
                <span>VALOR</span>
            </div>
        </div>
        ${input.bets.map(bet => `
        <div style="padding: 5px 0; border-bottom: 1px dashed #999;">
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr 1fr; font-size: 12px; text-align: center; align-items: center;">
                <span>${bet.type}</span>
                <span><strong>${bet.number}</strong></span>
                <span>${bet.prizeRange}º</span>
                <span>${bet.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
            </div>
        </div>
        `).join('')}
        <div style="text-align: right; margin-top: 15px; font-size: 16px; font-weight: bold;">
          <p style="margin: 0;">VALOR TOTAL: ${input.totalAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
        </div>
        <div style="text-align: center; margin-top: 20px; font-size: 10px;">
          <p style="margin: 0;">Boa Sorte!</p>
        </div>
      </div>
    `;

    // This part runs in a browser-like environment on the server
    const node = document.createElement('div');
    node.innerHTML = slipHtml;
    document.body.appendChild(node);
    
    const dataUrl = await toImage.toPng(node.firstChild as HTMLElement, {
        quality: 1,
        backgroundColor: '#ffffff'
    });

    document.body.removeChild(node);

    return { imageDataUrl: dataUrl };
  }
);
