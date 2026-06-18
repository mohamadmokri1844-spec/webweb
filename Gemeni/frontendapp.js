const state = {
  apiBase: "",
  token: ""
};

const apiBaseInput = document.getElementById("apiBase");
const tokenInput = document.getElementById("token");
const connectBtn = document.getElementById("connectBtn");
const sendPromptBtn = document.getElementById("sendPromptBtn");
const loadProfileBtn = document.getElementById("loadProfileBtn");
const agentPrompt = document.getElementById("agentPrompt");
const agentOutput = document.getElementById("agentOutput");
const secureChannel = document.getElementById("secureChannel");
const agentStatus = document.getElementById("agentStatus");
const marketStatus = document.getElementById("marketStatus");

function setOutput(content) {
  agentOutput.textContent = typeof content === "string"
    ? content
    : JSON.stringify(content, null, 2);
}

function setConnected(connected) {
  secureChannel.textContent = connected ? "Connected" : "Disconnected";
}

function getHeaders() {
  const headers = {
    "Content-Type": "application/json"
  };

  if (state.token) {
    headers.Authorization = `Bearer ${state.token}`;
  }

  return headers;
}

async function apiRequest(path, options = {}) {
  const res = await fetch(`${state.apiBase}${path}`, {
    ...options,
    headers: {
      ...getHeaders(),
      ...(options.headers || {})
    }
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(errorText || `Request failed with status ${res.status}`);
  }

  return res.json();
}

connectBtn.addEventListener("click", async () => {
  state.apiBase = apiBaseInput.value.trim();
  state.token = tokenInput.value.trim();

  if (!state.apiBase) {
    setOutput("API base URL is required.");
    return;
  }

  try {
    agentStatus.textContent = "Connecting";
    const result = await apiRequest("/profile");
    setConnected(true);
    marketStatus.textContent = "Live";
    agentStatus.textContent = "Ready";
    setOutput(result);
  } catch (error) {
    setConnected(false);
    agentStatus.textContent = "Error";
    setOutput(`Connection error: ${error.message}`);
  }
});

sendPromptBtn.addEventListener("click", async () => {
  const prompt = agentPrompt.value.trim();

  if (!prompt) {
    setOutput("Enter an instruction before sending.");
    return;
  }

  try {
    agentStatus.textContent = "Processing";
    const result = await apiRequest("/agent/query", {
      method: "POST",
      body: JSON.stringify({ prompt })
    });
    agentStatus.textContent = "Complete";
    setOutput(result);
  } catch (error) {
    agentStatus.textContent = "Error";
    setOutput(`Agent error: ${error.message}`);
  }
});

loadProfileBtn.addEventListener("click", async () => {
  try {
    const result = await apiRequest("/profile");
    setOutput(result);
  } catch (error) {
    setOutput(`Profile load error: ${error.message}`);
  }
});
