export async function onRequestPost(context) {
  const apiKey = context.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: "APIキーが設定されていません" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  let body;
  try {
    body = await context.request.json();
  } catch {
    return new Response(
      JSON.stringify({ error: "不正なリクエストです" }),
      { status: 400, headers: { "Content-Type": "application/json" } }
    );
  }

  const models = ["gemini-3.6-flash", "gemini-3-flash-preview"];
  for (const model of models) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: body.contents,
            systemInstruction: body.systemInstruction
          })
        }
      );
      if (!res.ok) continue;
      const data = await res.json();
      return new Response(JSON.stringify(data), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    } catch {
      // 次のモデルへフォールバック
    }
  }

  return new Response(
    JSON.stringify({ error: "Gemini APIからの応答に失敗しました" }),
    { status: 502, headers: { "Content-Type": "application/json" } }
  );
}
