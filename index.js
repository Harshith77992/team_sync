// index.js - TeamSync AI backend using Gemini (FREE)

const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");

const app = express();
app.use(cors());
app.use(express.json());

// Load Gemini Client
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Helper: build prompts
function buildPrompt(text, tone) {
  let toneInstruction;

  if (tone === "Empathetic") {
    toneInstruction = "Use a calm, understanding, empathetic tone.";
  } else if (tone === "Concise") {
    toneInstruction = "Use a brief, clear, and concise tone.";
  } else {
    toneInstruction = "Use a polite, formal, professional tone.";
  }

  const systemPrompt =
    "You rewrite internal team messages.\n" +
    "Rules:\n" +
    "1) Keep the same meaning.\n" +
    "2) " + toneInstruction + "\n" +
    "3) If message is rude or negative, rewrite as respectful + constructive.\n" +
    "4) If message is too short, expand it.\n" +
    "5) Fix grammar and spelling.\n" +
    "6) Do NOT add greetings or signatures.\n";

  const userPrompt = `Original message:\n"${text}"\n\nRewrite:`;

  return systemPrompt + "\n\n" + userPrompt;
}

// MAIN AI ENDPOINT
app.post("/teamsync/polish", async (req, res) => {
  try {
    const text = (req.body.text || "").trim();
    const tone = req.body.tone || "Professional";

    if (!text) {
      return res.status(400).json({ error: "Text is required" });
    }

    const prompt = buildPrompt(text, tone);

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });


    const result = await model.generateContent(prompt);
    const polished = result.response.text().trim();

    res.json({ polished });
  } catch (err) {
    console.error("AI error:", err);
    res.status(500).json({ error: "AI error", details: err.message });
  }
});

// Start Server
app.listen(3000, () => {
  console.log("TeamSync AI backend (Gemini) running on port 3000");
});
