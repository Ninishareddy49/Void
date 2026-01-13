// const fetch = require('node-fetch');
async function testChatVisuals() {
  try {
    console.log("Testing Chat Endpoint WITH Visuals...");
    const response = await fetch("http://127.0.0.1:3001/api/chat/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "59f9e6b3-42dd-4e53-9082-e08c7f04d4f5",
        message: "Show me my spending trend",
        history: [], // Test with empty history first
        responseLength: "default",
        generateVisuals: true,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`HTTP error! status: ${response.status} - ${text}`);
    }

    const data = await response.json();
    console.log("Response Source:", data.source); // Expected: 'gemini', not 'fallback'
    console.log("Message:", data.message);
    console.log("Widgets:", data.widgets?.length);
  } catch (error) {
    console.error("Test FAILED:", error);
  }
}

testChatVisuals();
