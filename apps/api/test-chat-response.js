async function testChat() {
  try {
    const response = await fetch("http://localhost:3001/api/chat/message", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: "59f9e6b3-42dd-4e53-9082-e08c7f04d4f5", // Valid user with transactions
        message: "Generate a visual of my spending in january",
        responseLength: "default",
        generateVisuals: true,
      }),
    });

    const data = await response.json();
    console.log("Response Status:", response.status);
    console.log("AI Message:", data.message);
    console.log("Widgets:", JSON.stringify(data.widgets, null, 2));

    if (data.source) console.log("Source:", data.source);
  } catch (error) {
    console.error("Test failed:", error);
  }
}

testChat();
