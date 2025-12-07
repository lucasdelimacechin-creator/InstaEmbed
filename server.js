import express from "express";
import fetch from "node-fetch";
import * as cheerio from "cheerio"; 
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(express.static(__dirname));
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));

app.get("/api/preview", async (req, res) => {
  const url = req.query.url;
  if (!url) return res.status(400).json({ error: "Query param 'url' é obrigatório." });

  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
    });

    if (!response.ok) return res.status(502).json({ error: `Falha ao buscar URL. Status: ${response.status}` });

    const html = await response.text();
    const $ = cheerio.load(html);

    const meta = {
      title: $('meta[property="og:title"]').attr('content') || null,
      description: $('meta[property="og:description"]').attr('content') || null,
      image: $('meta[property="og:image"]').attr('content') || null,
      type: $('meta[property="og:type"]').attr('content') || null,
      site: $('meta[property="og:site_name"]').attr('content') || "instagram.com",
      canonical: $('link[rel="canonical"]').attr('href') || url
    };

    res.json(meta);
  } catch (err) {
    console.error("Erro /api/preview:", err);
    res.status(500).json({ error: "Erro interno ao buscar metadados." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));
