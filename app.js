const chatLog = document.getElementById("chatLog");
const chatForm = document.getElementById("chatForm");
const userInput = document.getElementById("userInput");
const modeSelect = document.getElementById("modeSelect");
const detailRange = document.getElementById("detailRange");
const statusLine = document.getElementById("status");
const uiLangSelect = document.getElementById("uiLang");

const memory = [];
const MAX_MEMORY = 12;

const uiCopy = {
  ru: {
    status: "Готов помочь. Спрашивайте на русском, английском или японском.",
    placeholder: "Введите запрос...",
    modes: {
      expert: "Эксперт: точные ответы и структура.",
      teacher: "Учитель: объясню понятными шагами.",
      creator: "Творец: идеи, метафоры и стиль."
    }
  },
  en: {
    status: "Ready to help. Ask in Russian, English, or Japanese.",
    placeholder: "Type your request...",
    modes: {
      expert: "Expert: precise answers and structure.",
      teacher: "Teacher: clear step-by-step explanations.",
      creator: "Creator: ideas, metaphors, and style."
    }
  },
  ja: {
    status: "準備完了。日本語・英語・ロシア語で質問できます。",
    placeholder: "質問を入力...",
    modes: {
      expert: "専門家: 正確で整理された回答。",
      teacher: "先生: わかりやすいステップで説明。",
      creator: "クリエイター: アイデアと表現を重視。"
    }
  }
};

const responseTemplates = {
  ru: {
    greeting: "Привет! Я Trilume AI — помогу разобраться и предложу решения.",
    summary: "Вот краткое резюме запроса:",
    plan: "План действий:",
    idea: "Несколько идей:",
    translate: "Перевод (черновик):",
    tone: "Настроение ответа настроено:",
    memory: "Сохранила важные детали в память контекста."
  },
  en: {
    greeting: "Hi! I’m Trilume AI — here to clarify and deliver solutions.",
    summary: "Here is a concise summary:",
    plan: "Action plan:",
    idea: "A few ideas:",
    translate: "Draft translation:",
    tone: "Response tone tuned:",
    memory: "I stored the key details in context memory."
  },
  ja: {
    greeting: "こんにちは！Trilume AIです。整理して提案します。",
    summary: "要約はこちら：",
    plan: "進め方のプラン：",
    idea: "アイデア集：",
    translate: "翻訳（ドラフト）：",
    tone: "返答のトーンを調整しました：",
    memory: "重要情報をコンテキストに保存しました。"
  }
};

const creativeSignals = [
  "Добавила метафоры и визуальные образы.",
  "Сфокусировалась на сторителлинге.",
  "Ответ оформлен как сценарий для презентации.",
  "Запланировала эмоциональные акценты.",
  "Сделала структуру в виде карточек."
];

const quickPrompts = {
  brief: "Сделай ответ максимально кратким.",
  deep: "Дай максимально детальный разбор.",
  story: "Оформи как историю с героями.",
  compare: "Сравни варианты и выдели плюсы/минусы."
};

function detectLanguage(text) {
  if (/[ぁ-んァ-ン一-龥]/.test(text)) {
    return "ja";
  }
  if (/[a-zA-Z]/.test(text)) {
    return "en";
  }
  return "ru";
}

function pushMemory(role, content) {
  memory.push({ role, content });
  if (memory.length > MAX_MEMORY) {
    memory.shift();
  }
}

function renderMessage(role, content, meta) {
  const message = document.createElement("div");
  message.className = `message ${role}`;

  if (meta) {
    const metaLine = document.createElement("div");
    metaLine.className = "meta";
    metaLine.textContent = meta;
    message.appendChild(metaLine);
  }

  const body = document.createElement("div");
  body.textContent = content;
  message.appendChild(body);
  chatLog.appendChild(message);
  chatLog.scrollTop = chatLog.scrollHeight;
}

function buildResponse(text) {
  const lang = detectLanguage(text);
  const mode = modeSelect.value;
  const detail = Number(detailRange.value);
  const templates = responseTemplates[lang];
  const modeLine = uiCopy[lang].modes[mode];
  const detailLabel = `${detail}/5`;

  const responseParts = [
    `${templates.greeting}`,
    `${modeLine}`,
    `${templates.summary} ${text.slice(0, 140)}${text.length > 140 ? "..." : ""}`,
    `${templates.plan}`,
    `1. Разобрать задачу и выделить цели.\n2. Предложить 2-3 решения.\n3. Проверить по языкам: RU/EN/JA.\n4. Дать рекомендации по интерфейсу.\n5. Сформировать следующие шаги.`,
    `${templates.idea}\n• Голосовой помощник с переключением языка.\n• Визуальная карта мыслей для длинных ответов.\n• Быстрые кнопки действий в интерфейсе.\n• Режим «собеседник» с эмпатией.`,
    `Детализация: ${detailLabel}`
  ];

  if (mode === "creator") {
    const signal = creativeSignals[Math.floor(Math.random() * creativeSignals.length)];
    responseParts.push(signal);
  }

  return responseParts.join("\n\n");
}

function updateUiLanguage(value) {
  const copy = uiCopy[value];
  statusLine.textContent = copy.status;
  userInput.placeholder = copy.placeholder;
}

function handleTool(tool, lastUserMessage) {
  const lang = detectLanguage(lastUserMessage || "");
  const templates = responseTemplates[lang];

  switch (tool) {
    case "summary":
      return `${templates.summary} ${lastUserMessage?.slice(0, 100) || ""}`;
    case "translate":
      return `${templates.translate} ${lastUserMessage || ""}`;
    case "idea":
      return `${templates.idea}\n• Интерактивные сценарии.\n• Диалоги по ролям.\n• Авто-резюме в конце.`;
    case "plan":
      return `${templates.plan}\n1. Определить цели.\n2. Собрать данные.\n3. Сформировать ответ.\n4. Проверить стиль.`;
    case "tone":
      return `${templates.tone} ${modeSelect.options[modeSelect.selectedIndex].text}`;
    case "memory":
      return templates.memory;
    default:
      return buildResponse(lastUserMessage || "");
  }
}

chatForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = userInput.value.trim();
  if (!text) return;

  renderMessage("user", text, "Вы");
  pushMemory("user", text);

  const response = buildResponse(text);
  renderMessage("bot", response, "Trilume AI");
  pushMemory("assistant", response);

  userInput.value = "";
});

modeSelect.addEventListener("change", () => {
  const lang = uiLangSelect.value;
  statusLine.textContent = uiCopy[lang].modes[modeSelect.value];
});

uiLangSelect.addEventListener("change", (event) => {
  updateUiLanguage(event.target.value);
});

const tools = document.querySelectorAll(".chip");
tools.forEach((chip) => {
  chip.addEventListener("click", () => {
    const lastUser = memory
      .slice()
      .reverse()
      .find((item) => item.role === "user")?.content;
    const response = handleTool(chip.dataset.tool, lastUser || "");
    renderMessage("bot", response, "Trilume AI · инструмент");
    pushMemory("assistant", response);
  });
});

const quickButtons = document.querySelectorAll(".quick");
quickButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const prompt = quickPrompts[button.dataset.quick];
    userInput.value = `${userInput.value} ${prompt}`.trim();
    userInput.focus();
  });
});

updateUiLanguage("ru");
renderMessage(
  "bot",
  "Я создана как прототип трёхязычной нейросети. Опишите задачу, и я сформирую ответ с планом, идеями и голосовым стилем.",
  "Trilume AI"
);
