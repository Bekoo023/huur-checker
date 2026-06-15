// app/api/analyse/route.js
// Server-side: hier staat je API-sleutel veilig (nooit in de browser).
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic(); // leest automatisch ANTHROPIC_API_KEY uit .env.local

const SYSTEM_PROMPT = `Je bent een ervaren Nederlandse huurrecht-jurist die huurders helpt hun huurcontract te begrijpen. Je spreekt eenvoudige, geruststellende taal — geen juridisch jargon, alsof je het uitlegt aan een vriend zonder rechtenstudie.

Analyseer het meegestuurde huurcontract en let specifiek op:
- onredelijke of mogelijk onwettige bepalingen (te hoge of vage servicekosten, verboden boeteclausules, onredelijke opzegtermijnen, kosten die wettelijk niet voor de huurder zijn);
- afspraken die in het nadeel van de huurder afwijken van dwingend Nederlands huurrecht;
- ontbrekende of onduidelijke afspraken die later problemen geven (borg, indexering, onderhoud).

Geef MAXIMAAL 6 belangrijkste punten zodat je antwoord beknopt blijft. Houd elke uitleg bij 1 à 2 zinnen.

Antwoord UITSLUITEND met geldige JSON, zonder markdown, zonder uitleg eromheen, exact in dit formaat:
{
  "samenvatting": "2-3 zinnen in gewone taal: wat voor contract is dit en hoe staat de huurder ervoor",
  "vlaggen": [
    {
      "ernst": "hoog | midden | laag",
      "titel": "korte titel van het punt",
      "clausule": "waar in het contract dit over gaat",
      "uitleg": "waarom dit een aandachtspunt is, in gewone taal",
      "advies": "wat de huurder concreet kan doen"
    }
  ],
  "algemeen": "1-2 zinnen afsluitende tip"
}`;

export async function POST(request) {
  try {
    const { text } = await request.json();

    if (!text || text.trim().length < 40) {
      return Response.json(
        { error: "Plak iets meer tekst voor een zinnige analyse." },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1500,
      system: SYSTEM_PROMPT,
      messages: [
        { role: "user", content: `Hier is mijn huurcontract:\n\n${text}` },
      ],
    });

    const out = message.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    return Response.json({ text: out });
  } catch (e) {
    console.error(e);
    return Response.json(
      { error: "De analyse kon niet worden opgehaald. Probeer het opnieuw." },
      { status: 500 }
    );
  }
}