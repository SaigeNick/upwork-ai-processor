const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors());

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Головний ендпоінт для обробки даних
app.post('/api/process', async (req, res) => {
  const { rawText } = req.body;

  if (!rawText) {
    return res.status(400).json({ error: 'Поле rawText обовʼязкове' });
  }

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Дешева, швидка модель, ідеальна для таких тасків
      messages: [
        { 
            role: 'system', 
            content: 'You are an enterprise data extraction engine. Analyze the unstructured text, extract the core entities, and return a strict JSON payload adhering to the provided schema. All text outputs must be in English.' 
        },
        { 
            role: 'user', 
            content: rawText 
        },
        ],
      // Жорстка валідація структури на рівні API OpenAI
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "data_extraction_schema",
          strict: true,
          schema: {
            type: "object",
            properties: {
              category: { 
                type: "string", 
                description: "Головна категорія тексту (наприклад: Скарги, Ідея, Замовлення, Спам)." 
              },
              summary: { 
                type: "string", 
                description: "Стисла суть тексту в одне речення українською мовою." 
              },
              sentiment: { 
                type: "string", 
                enum: ["positive", "neutral", "negative"],
                description: "Емоційне забарвлення тексту."
              },
              actionItems: {
                type: "array",
                items: { type: "string" },
                description: "Список конкретних дій або завдань, які потрібно виконати на основі цього тексту."
              }
            },
            required: ["category", "summary", "sentiment", "actionItems"],
            additionalProperties: false
          }
        }
      }
    });

    // Парсимо результат, який гарантовано прийде у вигляді валідного JSON-рядка
    const resultJson = JSON.parse(response.choices[0].message.content);
    
    // СТАЛО:
    res.json({
    success: true,
    data: resultJson,
    usage: response.usage // Передаємо дані про токени (prompt_tokens, completion_tokens)
    });

  } catch (error) {
    console.error('Помилка API:', error);
    res.status(500).json({ success: false, error: 'Щось пішло не так при обробці даних' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Сервер піднявся на порту ${PORT}`);
});