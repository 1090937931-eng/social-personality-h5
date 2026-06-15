(() => {
const { questions } = window.SocialPersonalityQuestions;
const { results } = window.SocialPersonalityResults;
const { calculateResult } = window.SocialPersonalityScoring;
const { clearState, loadState, saveState } = window.SocialPersonalityStorage;

const app = document.querySelector("#app");
const initial = loadState() || {};

const state = {
  page: initial.page || (initial.answers && Object.keys(initial.answers).length ? "quiz" : "home"),
  current: Number.isInteger(initial.current) ? initial.current : 0,
  answers: initial.answers || {},
  resultId: initial.resultId || null,
  saving: false,
};

function persist() {
  saveState({
    page: state.page,
    current: state.current,
    answers: state.answers,
    resultId: state.resultId,
  });
}

function setPage(page) {
  state.page = page;
  persist();
  render();
}

function doodles() {
  return `
    <span class="doodle doodle-q">?</span>
    <span class="doodle doodle-bang">!</span>
    <span class="doodle doodle-eye">◉</span>
    <span class="sticker sticker-note">对方撤回了一条消息</span>
    <span class="sticker sticker-chat">正在输入...</span>
  `;
}

function homeView() {
  return `
    <section class="screen home-screen">
      ${doodles()}
      <p class="eyebrow">互联网社交异常检测报告</p>
      <h1 class="title">你的<br />社交人格</h1>
      <div class="paper-card intro-card tilt-left">
        <p>按直觉来，系统只是路过围观一下。</p>
        <p>轻轻点几下，看看你的社交人格会掉落哪一款。</p>
      </div>
      <button class="primary-btn" data-action="start">开始检测</button>
      <p class="tiny">共 ${questions.length} 题｜约 2 分钟｜结果仅供发疯参考</p>
    </section>
  `;
}

function progressView() {
  const percent = Math.round(((state.current + 1) / questions.length) * 100);
  return `
    <div class="quiz-top">
      <div>
        <p class="eyebrow small">Q${state.current + 1} / ${questions.length}</p>
        <p class="progress-text">当前进度 ${percent}%</p>
      </div>
      <button class="ghost-btn tiny-btn" data-action="home">首页</button>
    </div>
    <div class="progress-bar" aria-label="答题进度">
      <span style="width:${percent}%"></span>
    </div>
  `;
}

function quizView() {
  const question = questions[state.current];
  const selected = state.answers[question.id];

  return `
    <section class="screen quiz-screen">
      ${doodles()}
      ${progressView()}
      <article class="paper-card question-card tilt-right">
        <p class="question-index">第 ${question.id} 题</p>
        <h2>${question.text}</h2>
      </article>
      <div class="options">
        ${question.options
          .map(([key, text, resultId]) => {
            const isSelected = selected === resultId;
            return `<button class="option-btn ${isSelected ? "selected" : ""}" data-answer="${resultId}">
              <b>${key}</b><span>${text}</span>
            </button>`;
          })
          .join("")}
      </div>
      <div class="nav-row">
        <button class="secondary-btn" data-action="prev" ${state.current === 0 ? "disabled" : ""}>上一题</button>
        <button class="secondary-btn" data-action="next" ${selected ? "" : "disabled"}>
          ${state.current === questions.length - 1 ? "查看我的社交人格" : "下一题"}
        </button>
      </div>
    </section>
  `;
}

function statRows(profile) {
  return profile.stats
    .map(
      ([name, value]) => `
      <div class="stat-row">
        <span>${name}</span>
        <div class="stat-track"><i style="width:${value}%"></i></div>
        <b>${value}%</b>
      </div>
    `,
    )
    .join("");
}

function resultCard(profile) {
  return `
    <section id="share-card" class="share-card">
      <div class="share-doodles">
        <span>?</span><span>✦</span><span>...</span><span>!</span>
      </div>
      <p class="card-kicker">你的社交人格｜检测结果</p>
      <h2>你被确诊为</h2>
      <h3>${profile.name}</h3>
      <p class="label-pill">${profile.label}</p>
      <p class="card-diagnosis">${profile.diagnosis}</p>
      <div class="symptom-card">
        <b>发病三连</b>
        <p>${profile.symptoms.join(" / ")}</p>
      </div>
      <div class="mini-stats">
        ${profile.stats.map(([name, value]) => `<p><span>${name}</span><b>${value}%</b></p>`).join("")}
      </div>
      <footer>长按识别 / 分享给朋友测测</footer>
    </section>
  `;
}

function resultView() {
  const resultId = state.resultId || calculateResult(state.answers);
  state.resultId = resultId;
  const profile = results[resultId];
  persist();

  return `
    <section class="screen result-screen">
      ${doodles()}
      <p class="eyebrow">检测完成</p>
      <h1 class="result-title">你的互联网社交人格已暴露</h1>
      <article class="paper-card result-panel">
        <p class="diagnosis-prefix">你被确诊为：</p>
        <h2>${profile.name}</h2>
        <p class="label-pill">${profile.label}</p>
        <p class="diagnosis">${profile.diagnosis}</p>
        <div class="trigger-box">
          <b>血压开关</b>
          <span>${profile.trigger}</span>
        </div>
        <div class="symptoms">
          <b>发病三连</b>
          <div>${profile.symptoms.map((item) => `<span>${item}</span>`).join("")}</div>
        </div>
        <div class="stats">
          <b>精神参数</b>
          ${statRows(profile)}
        </div>
        <p class="share-text">${profile.shareText}</p>
      </article>
      ${resultCard(profile)}
      <div class="action-stack">
        <button class="primary-btn" data-action="save-card">${state.saving ? "正在生成..." : "保存结果卡"}</button>
        <button class="secondary-btn" data-action="restart">再测一次</button>
        <button class="ghost-btn" data-action="copy">发给朋友测</button>
      </div>
      <p class="tiny">截图发群里，看看谁最不想承认。</p>
    </section>
  `;
}

function render() {
  app.innerHTML = state.page === "home" ? homeView() : state.page === "quiz" ? quizView() : resultView();
}

function finishIfReady() {
  if (Object.keys(state.answers).length >= questions.length) {
    state.resultId = calculateResult(state.answers);
    setPage("result");
  }
}

function answerCurrent(resultId) {
  const question = questions[state.current];
  state.answers[question.id] = resultId;
  state.resultId = null;
  persist();
  render();
  window.setTimeout(() => {
    if (state.current < questions.length - 1) {
      state.current += 1;
      persist();
      render();
    } else {
      finishIfReady();
    }
  }, 180);
}

function drawWrappedText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 99) {
  const chars = Array.from(text);
  let line = "";
  let lines = [];
  chars.forEach((char) => {
    const test = line + char;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = char;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  lines = lines.slice(0, maxLines);
  lines.forEach((item, index) => ctx.fillText(item, x, y + index * lineHeight));
  return y + lines.length * lineHeight;
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function downloadCard() {
  const profile = results[state.resultId || calculateResult(state.answers)];
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1920;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff3d8";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#f7a7c8";
  ctx.font = "900 110px sans-serif";
  ctx.fillText("?", 86, 210);
  ctx.fillStyle = "#9cd8b7";
  ctx.fillText("!", 890, 230);
  ctx.fillStyle = "#d85c5c";
  ctx.font = "800 56px sans-serif";
  ctx.fillText("正在输入...", 650, 360);

  ctx.fillStyle = "#f6a33a";
  ctx.font = "900 76px sans-serif";
  ctx.fillText("你的社交人格", 140, 210);
  ctx.font = "700 36px sans-serif";
  ctx.fillText("互联网社交异常检测报告", 142, 270);

  ctx.fillStyle = "#aee1f9";
  ctx.strokeStyle = "#f2a33c";
  ctx.lineWidth = 9;
  roundRect(ctx, 90, 360, 900, 1180, 46);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#1d3557";
  ctx.font = "700 44px sans-serif";
  ctx.fillText("你被确诊为", 160, 480);
  ctx.fillStyle = "#f6a33a";
  ctx.font = "900 98px sans-serif";
  drawWrappedText(ctx, profile.name, 158, 610, 760, 112, 2);

  ctx.fillStyle = "#fff3d8";
  roundRect(ctx, 160, 760, 520, 86, 43);
  ctx.fill();
  ctx.fillStyle = "#1d3557";
  ctx.font = "800 42px sans-serif";
  ctx.fillText(profile.label, 198, 817);

  ctx.font = "700 44px sans-serif";
  let y = drawWrappedText(ctx, profile.diagnosis, 160, 930, 750, 66, 4) + 40;

  ctx.fillStyle = "#d85c5c";
  ctx.font = "800 40px sans-serif";
  ctx.fillText("发病三连", 160, y);
  ctx.fillStyle = "#1d3557";
  ctx.font = "700 42px sans-serif";
  y = drawWrappedText(ctx, profile.symptoms.join(" / "), 160, y + 74, 760, 58, 2) + 40;

  ctx.fillStyle = "#1d3557";
  ctx.font = "800 40px sans-serif";
  ctx.fillText("精神参数", 160, y);
  y += 72;
  profile.stats.forEach(([name, value]) => {
    ctx.fillStyle = "#1d3557";
    ctx.font = "700 34px sans-serif";
    ctx.fillText(name, 160, y);
    ctx.fillStyle = "#f6a33a";
    roundRect(ctx, 470, y - 30, 350, 30, 15);
    ctx.fill();
    ctx.fillStyle = "#d85c5c";
    roundRect(ctx, 470, y - 30, Math.round(350 * value / 100), 30, 15);
    ctx.fill();
    ctx.fillStyle = "#1d3557";
    ctx.font = "800 34px sans-serif";
    ctx.fillText(`${value}%`, 850, y);
    y += 72;
  });

  ctx.fillStyle = "#1d3557";
  ctx.font = "700 38px sans-serif";
  drawWrappedText(ctx, profile.shareText, 150, 1645, 790, 56, 3);
  ctx.fillStyle = "#d85c5c";
  ctx.font = "800 34px sans-serif";
  ctx.fillText("长按识别 / 分享给朋友测测", 300, 1810);

  const link = document.createElement("a");
  link.download = `你的社交人格-${profile.name}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}

async function copyShareText() {
  const profile = results[state.resultId || calculateResult(state.answers)];
  const text = `${profile.shareText} 快来测测你的社交人格！`;
  try {
    await navigator.clipboard.writeText(text);
    window.alert("分享文案已复制。");
  } catch {
    window.alert(text);
  }
}

app.addEventListener("click", (event) => {
  const actionTarget = event.target.closest("[data-action]");
  const answerTarget = event.target.closest("[data-answer]");

  if (answerTarget) {
    answerCurrent(answerTarget.dataset.answer);
    return;
  }

  if (!actionTarget) return;
  const action = actionTarget.dataset.action;

  if (action === "start") {
    state.current = Object.keys(state.answers).length
      ? Math.min(Object.keys(state.answers).length, questions.length - 1)
      : 0;
    setPage("quiz");
  }
  if (action === "home") setPage("home");
  if (action === "prev" && state.current > 0) {
    state.current -= 1;
    state.resultId = null;
    setPage("quiz");
  }
  if (action === "next") {
    if (state.current < questions.length - 1) {
      state.current += 1;
      setPage("quiz");
    } else {
      finishIfReady();
    }
  }
  if (action === "restart") {
    clearState();
    state.page = "home";
    state.current = 0;
    state.answers = {};
    state.resultId = null;
    render();
  }
  if (action === "save-card") downloadCard();
  if (action === "copy") copyShareText();
});

render();
})();
