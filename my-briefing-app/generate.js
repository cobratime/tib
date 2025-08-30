// This function runs on Vercel's backend, not in the user's browser.
export default async function handler(request, response) {
    // We only accept POST requests
    if (request.method !== 'POST') {
        return response.status(405).json({ message: 'Method not allowed' });
    }

    try {
        // Get the prompts from the frontend request
        const { systemPrompt, userQuery, useSearch } = request.body;

        // CRITICAL: Get the secret API key from Vercel's Environment Variables
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("API key is not configured.");
        }

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
        
        const payload = {
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: { parts: [{ text: systemPrompt }] },
        };
        if (useSearch) {
            payload.tools = [{ "google_search": {} }];
        }

        const geminiResponse = await fetch(apiUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!geminiResponse.ok) {
            const errorBody = await geminiResponse.text();
            console.error("Google API Error:", errorBody);
            return response.status(geminiResponse.status).json({ message: `Google API Error: ${errorBody}` });
        }

        const data = await geminiResponse.json();
        
        // Send the successful response back to the frontend
        response.status(200).json(data);

    } catch (error) {
        console.error("Serverless function error:", error);
        response.status(500).json({ message: `Internal Server Error: ${error.message}` });
    }
}
