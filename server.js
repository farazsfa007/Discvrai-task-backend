import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// i have use google ai api key
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// this line will load the mock data from products.json
const products = JSON.parse(fs.readFileSync('./products.json', 'utf-8'));

// GET api:- /api/products
app.get('/api/products', (req, res) => {
    res.json(products);
});

// POST api:- /api/ask
app.post('/api/ask', async (req, res) => {
    const { query } = req.body;

    if (!query) {
        return res.status(400).json({ error: "Query is required." });
    }


    try {
        const model = genAI.getGenerativeModel({ 
        model: "gemini-2.5-flash",
        generationConfig: { responseMimeType: "application/json" }
        });

    // This is prompt for the data summary of the product
        const prompt = `
        You are an AI shopping assistant. Here is our product catalog:
        ${JSON.stringify(products)}
        
        The user is asking: "${query}"
        
        Based ONLY on the product catalog above, find the products that best match the user's query. 
        Return your response strictly in the following JSON format:
        {
            "productIds": ["P001", "P002"],
            "summary": "A short, helpful 1-2 sentence summary explaining why these products match the query."
        }
        If no products match, return an empty array for productIds and a polite summary explaining we don't have that item.
        `;

    // i have call the api 
        const result = await model.generateContent(prompt);
    
        const responseText = result.response.text();
        const aiResult = JSON.parse(responseText);
        
        res.json(aiResult);

    } catch (error) {
        console.error("Gemini API Error:", error);
        res.status(503).json({ error: "The AI assistant is currently unavailable. Please try again later." });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));