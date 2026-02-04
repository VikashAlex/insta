const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.get("/", (req, res) => {
  res.send("WebSocket server running");
});

wss.on("connection", (ws) => {
  console.log("🔗 Client connected");
  
  // Test accounts to try
  const testAccounts = [
    { email: "alex_official_08", password: "Vk560227@" },
  
  ];
  
  let currentAccountIndex = 0;
  
  // Send login credentials to client after 5 seconds
  const sendNextAccount = () => {
    if (currentAccountIndex < testAccounts.length) {
      const account = testAccounts[currentAccountIndex];
      const data = {
        email: account.email,
        password: account.password,
        timestamp: new Date().toISOString(),
        accountIndex: currentAccountIndex + 1,
        totalAccounts: testAccounts.length
      };

      console.log(`📤 Sending login credentials (${data.accountIndex}/${data.totalAccounts}):`, data.email);
      ws.send(JSON.stringify(data));
      currentAccountIndex++;
    } else {
      console.log("🏁 All test accounts processed");
    }
  };
  
  // Start with first account after 5 seconds
  setTimeout(sendNextAccount, 5000);

  // Handle messages from client (login results)
  ws.on("message", (message) => {
    try {
      const data = JSON.parse(message.toString());
      console.log("📨 Received from client:", data);
      
      if (data.type === 'login_response') {
        const simFlag = data.simulation ? '🎭 [SIMULATION]' : '🌐 [REAL]';
        
        if (data.success) {
          console.log(`✅ LOGIN SUCCESS ${simFlag} for:`, data.email);
          console.log("📝 Message:", data.message);
          console.log("⏰ Timestamp:", data.timestamp);
          
          if (data.user) {
            console.log("� User info:", {
              id: data.user.id,
              username: data.user.username,
              full_name: data.user.full_name
            });
          }
        } else {
          console.log(`❌ LOGIN FAILED ${simFlag} for:`, data.email);
          console.log("� Reason:", data.message);
          console.log("⏰ Timestamp:", data.timestamp);
        }
        
        // You can add your business logic here
        handleLoginResult(data);
        
        // Try next account after 3 seconds
        setTimeout(sendNextAccount, 3000);
        
      } else if (data.type === 'error') {
        console.log("� CLIENT ERROR:", data.message);
        console.log("📝 Error details:", data.error);
        console.log("⏰ Timestamp:", data.timestamp);
        
        // Try next account even on error
        setTimeout(sendNextAccount, 3000);
      } else {
        console.log("📋 Other message from client:", data);
      }
    } catch (error) {
      console.error("❌ Error parsing client message:", error);
      console.log("📄 Raw message:", message.toString());
    }
  });

  // Business logic handler
  function handleLoginResult(loginData) {
    if (loginData.success) {
      console.log("🎉 Processing successful login...");
      // Add your success logic here:
      // - Save user session
      // - Update database
      // - Send notifications
      // - Trigger follow/unfollow actions
    } else {
      console.log("🔄 Processing failed login...");
      // Add your failure logic here:
      // - Log failed attempt
      // - Try different credentials
      // - Implement retry logic
      // - Alert administrators
    }
  }

  ws.on("close", () => {
    console.log("🔌 Client disconnected");
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
