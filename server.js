const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const API_KEY = process.env.GEMINI_API_KEY;

app.get("/", (req, res) => {
  res.send("AI Dog Server работает 🐶");
});

app.post("/api/chat", async (req, res) => {
  try {
    const text = req.body.text;

    if (!text) {
      return res.json({ answer: "Ты ничего не написал 😅" });
    }

    if (!API_KEY) {
      return res.json({ answer: "На сервере не добавлен GEMINI_API_KEY" });
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text:
                    "Ты учебный AI-помощник. Отвечай понятно, просто и по делу. Не помогай списывать, а объясняй материал.\n\n" +
                    text
                }
              ]
            }
          ]
        })
      }
    );

    const data = await response.json();

    const answer =
      data?.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("\n") ||
      data?.error?.message ||
      "AI не дал ответ";

    res.json({ answer });

  } catch (err) {
    console.error(err);
    res.json({ answer: "Ошибка сервера 😵" });
  }
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("Server started on port " + PORT);
});
