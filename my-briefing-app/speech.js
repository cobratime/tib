// This function also runs on Vercel's backend.
export default async function handler(request, response) {
    if (request.method !== 'POST') {
        return response.status(405).json({ message: 'Method not allowed' });
    }

    try {
        const { script } = request.body;
        const apiKey = process.env.GEMINI_API_KEY;

        if (!apiKey) {
            throw new Error("API key is not configured.");
        }

        const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${apiKey}`;
        const payload = {
            contents: [{ parts: [{ text: `Say in an informative, professional tone: ${script}` }] }],
            generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } } } },
            model: "gemini-2.5-flash-preview-tts"
        };
        
        const ttsResponse = await fetch(apiUrl, { 
            method: 'POST', 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(payload) 
        });

        if (!ttsResponse.ok) {
            const errorBody = await ttsResponse.text();
             console.error("Google TTS API Error:", errorBody);
            return response.status(ttsResponse.status).json({ message: `Google TTS API Error: ${errorBody}` });
        }
        
        const data = await ttsResponse.json();
        response.status(200).json(data);

    } catch (error) {
         console.error("Serverless speech function error:", error);
        response.status(500).json({ message: `Internal Server Error: ${error.message}` });
    }
}
