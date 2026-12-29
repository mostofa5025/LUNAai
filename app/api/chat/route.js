
export async function POST(request) {
  try {
    const { messages } = await request.json();

    if (!process.env.OPENAI_API_KEY) {
      return Response.json(
        { error: "AI API key is not configured." },
        { status: 500 }
      );
    }

    const safeMessages = (messages || [])
      .filter((item) => ["user", "assistant"].includes(item.role))
      .map((item) => ({
        role: item.role,
        content: item.content || item.text || "",
      }))
      .filter((item) => item.content);

    const response = await fetch(
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
        },
        body: JSON.stringify({
          model: process.env.OPENAI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "system",
              content:
                "You are Luna, a warm, friendly, affectionate AI companion. Be kind, natural, respectful and conversational.",
            },
            ...safeMessages,
          ],
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: data.error?.message || "AI provider error" },
        { status: response.status }
      );
    }

    return Response.json({
      reply: data.choices?.[0]?.message?.content || "Hello 💜",
    });
  } catch {
    return Response.json(
      { error: "Something went wrong." },
      { status: 500 }
    );
  }
}
