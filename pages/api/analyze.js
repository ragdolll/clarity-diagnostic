export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { answers } = req.body;

  const prompt = `You are a brand narrative analyst. A founder has completed a diagnostic about their messaging clarity and consistency. Analyze their inputs and provide a personalized diagnostic report.

Here are their answers:

WHAT THEY SAY ABOUT THEMSELVES (Website/A):
${answers.q1 || "Not provided"}

WHAT THEY TELL OTHERS (Pitch/B):
${answers.q2 || "Not provided"}

WHAT THEY ACTUALLY DO (Process/C):
${answers.q3 || "Not provided"}

TOUCHPOINTS (Consistency check):
- LinkedIn: ${answers.q4?.linkedin || "Not provided"}
- Email: ${answers.q4?.email || "Not provided"}
- Sales/Pitch: ${answers.q4?.pitch || "Not provided"}

WHAT THEIR TEAM SAYS:
${answers.q5 || "Not provided"}

Analyze these inputs and return a JSON object ONLY (no markdown, no preamble) with this exact structure:
{
  "clarityScore": <number 0-3>,
  "consistencyScore": <number 0-2>,
  "totalScore": <number 0-5>,
  "bucket": "<one of: Aligned & Clear | Mostly Aligned | Scattered Message | Fragmented>",
  "bucketDescription": "<2 sentence description of what this means for their business>",
  "strongestPoint": "<specific observation about what they do best, referencing their actual words>",
  "biggestGap": "<the single most important contradiction or weakness, with specific reference to their actual words>",
  "abcAnalysis": "<2-3 sentences analyzing whether A, B, and C say the same thing or contradict each other. Quote their actual words.>",
  "teamGap": "<1-2 sentences on whether their team answer aligns with what the founder says. Quote both.>",
  "businessCost": "<1 sentence on what this misalignment is likely costing them in real business terms>",
  "urgencyStatement": "<1 punchy sentence that creates urgency to fix this>"
}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();
    const text = data.content?.[0]?.text || "";
    const clean = text.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);
    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: "Analysis failed" });
  }
}
