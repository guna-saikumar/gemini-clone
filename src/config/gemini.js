const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

async function runChat(messagesOrPrompt) {
  if (!API_KEY) {
    throw new Error("API key not configured. Please set VITE_GEMINI_API_KEY in your .env file.");
  }
  
  const url = `https://api.groq.com/openai/v1/chat/completions`;

  // Handle both array of messages (for conversation) and string (for single prompt)
  let messages;
  if (Array.isArray(messagesOrPrompt)) {
    // If it's an array, use it as chat history
    messages = messagesOrPrompt;
  } else {
    // If it's a string, create a single user message
    messages = [{ role: "user", content: messagesOrPrompt }];
  }

  const body = {
    model: "llama-3.3-70b-versatile",
    messages: messages,
    temperature: 0.7,
    max_tokens: 1024
  };

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${API_KEY}`
      },
      body: JSON.stringify(body)
    });

    if (!res.ok) {
      const errorData = await res.json();
      console.error("Groq API error status:", res.status);
      console.error("Groq API error data:", errorData);
      throw new Error(errorData.error?.message || `API returned ${res.status}`);
    }

    const data = await res.json();
    console.log("Groq response:", data);
    // Extract the text response from Groq
    return data.choices?.[0]?.message?.content || "";
  } catch (error) {
    console.error("Full error:", error.message);
    console.error("Error stack:", error);
    return `Error: ${error.message}`;
  }
}

export default runChat;
