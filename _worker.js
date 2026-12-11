export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      try {
        if (!env.GEMINI_API_KEY) {
          return new Response(
            JSON.stringify({ error: "GEMINI_API_KEY is not set in Cloudflare." }),
            { status: 500, headers: { "Content-Type": "application/json" } }
          );
        }

        const { userInput, systemPrompt } = await request.json();

        const geminiResponse = await fetch(
          `https://googleapis.com{env.GEMINI_API_KEY}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [{ text: systemPrompt }]
              },
              contents: [
                {
                  role: "user",
                  parts: [{ text: userInput }]
                }
              ]
            })
          }
        );

        const data = await geminiResponse.json();
        const reply =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          "Sorry, I didn't catch that. Could you say it again?";

        return new Response(JSON.stringify({ reply }), {
          headers: { "Content-Type": "application/json" }
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ error: "Failed to reach Gemini API." }),
          { status: 500, headers: { "Content-Type": "application/json" } }
        );
      }
    }

    return env.ASSETS.fetch(request);
  }
};
