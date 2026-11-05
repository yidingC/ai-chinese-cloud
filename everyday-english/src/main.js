import { scenes, getScene } from "./data/scenes.js";
import {
  advancePractice,
  choosePracticeAnswer,
  createPracticeSession,
  practiceScore
} from "./data/practice.js";
import { EverydayBook } from "./three/book.js";
import { SpeechPlayer } from "./audio.js";

const $ = (selector) => document.querySelector(selector);

const app = $("#app");
const loadingScreen = $("#loadingScreen");
const fatalError = $("#fatalError");
const leftPage = $("#leftPage");
const rightPage = $("#rightPage");
const readerShell = $("#readerShell");
const openBookButton = $("#openBookButton");
const vocabPopover = $("#vocabPopover");
const practiceModal = $("#practiceModal");
const contentsModal = $("#contentsModal");
const helpPopover = $("#helpPopover");
const toast = $("#toast");
const soundButton = $("#soundButton");
const prevPageButton = $("#prevPageButton");
const nextPageButton = $("#nextPageButton");
const sceneSidePrev = $("#sceneSidePrev");
const sceneSideNext = $("#sceneSideNext");
const captionPlay = $("#captionPlay");
const captionDock = $("#captionDock");
const captionIdle = $("#captionIdle");
const captionLive = $("#captionLive");
const captionSpeaker = $("#captionSpeaker");
const captionEn = $("#captionEn");
const captionZh = $("#captionZh");
const captionStep = $("#captionStep");
const characterRoster = $("#characterRoster");
const dialogueList = $("#dialogueList");
const vocabList = $("#vocabList");
const practiceBody = $("#practiceBody");
const practiceSteps = $("#practiceSteps");
const contentsList = $("#contentsList");

let currentIndex = 0;
let currentLine = -1;
let practice = null;
let soundEnabled = true;
let toastTimer = 0;
let activeVocabButton = null;
let lastFocusedElement = null;
let book = null;

const escapeHtml = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const speakerLabel = (speaker) => `${speaker.name.toUpperCase()} · ${speaker.role.toUpperCase()}`;

const showToast = (message, duration = 2200) => {
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), duration);
};

const speech = new SpeechPlayer({
  onStart: () => {
    captionPlay.classList.add("is-speaking");
  },
  onEnd: () => {
    captionPlay.classList.remove("is-speaking");
    book?.stopTalking();
  },
  onError: (message) => {
    if (soundEnabled) {
      showToast(
        typeof message === "string" && message.includes("语音")
          ? message
          : "没有找到可用的英文语音，字幕仍可正常阅读。"
      );
    }
  }
});

const updateSoundUI = () => {
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  const small = soundButton.querySelector(".sound-label small");
  if (small) small.textContent = soundEnabled ? "Sound on" : "Sound off";
};

const setControlsBusy = (busy) => {
  const atFirst = currentIndex === 0;
  const atLast = currentIndex === scenes.length - 1;
  prevPageButton.disabled = busy || atFirst;
  nextPageButton.disabled = busy || atLast;
  sceneSidePrev.disabled = busy || atFirst;
  sceneSideNext.disabled = busy || atLast;
  $("#contentsButton").disabled = busy;
};

const clearLine = () => {
  currentLine = -1;
  captionLive.hidden = true;
  captionIdle.hidden = false;
  captionDock.style.removeProperty("--speaker-color");
  dialogueList.querySelectorAll(".dialogue-line").forEach((line) => {
    line.classList.remove("is-active");
  });
  characterRoster.querySelectorAll(".character-chip").forEach((button) => {
    button.classList.remove("is-active");
  });
  speech.cancel();
  captionPlay.classList.remove("is-speaking");
  book?.stopTalking();
};

const syncActiveLine = (index) => {
  dialogueList.querySelectorAll(".dialogue-line").forEach((line) => {
    line.classList.toggle("is-active", Number(line.dataset.line) === index);
  });
  const activeLine = dialogueList.querySelector(`.dialogue-line[data-line="${index}"]`);
  activeLine?.scrollIntoView({ block: "nearest", behavior: "smooth" });
};

const activateLine = (index, { speak = true } = {}) => {
  const scene = getScene(currentIndex);
  const line = scene.dialogue[index];
  if (!line) return;
  currentLine = index;
  const speaker = scene.characters[line.speaker];

  captionIdle.hidden = true;
  captionLive.hidden = false;
  captionDock.style.setProperty("--speaker-color", speaker.color);
  captionSpeaker.textContent = speakerLabel(speaker);
  captionStep.textContent = `LINE ${String(index + 1).padStart(2, "0")} / ${String(
    scene.dialogue.length
  ).padStart(2, "0")}`;
  captionEn.textContent = line.en;
  captionZh.textContent = line.zh;

  characterRoster.querySelectorAll(".character-chip").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.character === line.speaker);
  });
  syncActiveLine(index);
  book?.setCharacterFocus(line.speaker);

  if (speak && soundEnabled) {
    if (!speech.speak(line.en)) {
      window.setTimeout(() => book?.stopTalking(), 40);
    }
  } else {
    window.setTimeout(() => book?.stopTalking(), 50);
  }
};

const selectCharacter = (characterId) => {
  const scene = getScene(currentIndex);
  if (!scene.characters[characterId]) return;

  if (currentLine >= 0 && scene.dialogue[currentLine].speaker === characterId) {
    activateLine(currentLine);
    return;
  }

  let index = scene.dialogue.findIndex(
    (line, lineIndex) => lineIndex > currentLine && line.speaker === characterId
  );
  if (index < 0) {
    index = scene.dialogue.findIndex((line) => line.speaker === characterId);
  }
  if (index >= 0) activateLine(index);
};

const advanceLine = () => {
  const scene = getScene(currentIndex);
  const nextIndex = currentLine < 0 ? 0 : (currentLine + 1) % scene.dialogue.length;
  activateLine(nextIndex);
};

const renderCharacterRoster = (scene) => {
  characterRoster.innerHTML = Object.entries(scene.characters)
    .map(
      ([id, character], index) => `
        <button
          class="character-chip"
          type="button"
          data-character="${escapeHtml(id)}"
          style="--character-color: ${escapeHtml(character.color)}; animation-delay: ${index * 70}ms"
          aria-label="Speak with ${escapeHtml(character.name)}, ${escapeHtml(character.role)}"
        >
          <span class="chip-avatar">${escapeHtml(character.name.charAt(0))}</span>
          <span class="chip-copy">
            <strong>${escapeHtml(character.name)}</strong>
            <small>${escapeHtml(character.role)}</small>
          </span>
        </button>
      `
    )
    .join("");
};

const renderVocabulary = (scene) => {
  vocabList.innerHTML = scene.vocabulary
    .map(
      (item, index) => `
        <button class="vocab-button" type="button" data-vocab="${index}" aria-expanded="false">
          <span class="vocab-primary">
            <span class="vocab-word">${escapeHtml(item.word)}</span>
            <span class="vocab-part">${escapeHtml(item.part)}</span>
          </span>
          <span class="vocab-cn">${escapeHtml(item.chinese)}</span>
          <span class="vocab-plus" aria-hidden="true">
            <svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"></path></svg>
          </span>
        </button>
      `
    )
    .join("");
};

const renderPhrases = (scene) => {
  $("#phraseList").innerHTML = scene.phrases
    .map(
      (phrase) => `
        <div class="phrase-item">
          <div class="phrase-row">
            <span class="phrase-en">${escapeHtml(phrase.phrase)}</span>
            <span class="phrase-zh">${escapeHtml(phrase.chinese)}</span>
          </div>
          <p class="phrase-usage">${escapeHtml(phrase.usage)}</p>
        </div>
      `
    )
    .join("");
};

const renderDialogue = (scene) => {
  dialogueList.innerHTML = scene.dialogue
    .map((line, index) => {
      const speaker = scene.characters[line.speaker];
      return `
        <div
          class="dialogue-line"
          data-line="${index}"
          role="button"
          tabindex="0"
          aria-label="Play line ${index + 1}, ${escapeHtml(speaker.name)}: ${escapeHtml(line.en)}"
          style="--line-speaker: ${escapeHtml(speaker.color)}"
        >
          <span class="dialogue-avatar">${escapeHtml(speaker.name.charAt(0))}</span>
          <div class="dialogue-content">
            <div class="dialogue-meta">
              <span class="dialogue-speaker">${escapeHtml(speaker.name)} · ${escapeHtml(speaker.role)}</span>
              <button
                class="dialogue-play-dot"
                type="button"
                data-play-line="${index}"
                aria-label="Play line ${index + 1}"
              >
                <svg viewBox="0 0 24 24"><path d="M8 5.5 18 12 8 18.5z"></path></svg>
              </button>
            </div>
            <p class="dialogue-en">${escapeHtml(line.en)}</p>
            <p class="dialogue-zh">${escapeHtml(line.zh)}</p>
          </div>
        </div>
      `;
    })
    .join("");
};

const renderContents = () => {
  contentsList.innerHTML = scenes
    .map(
      (scene, index) => `
        <button
          class="chapter-card ${index === currentIndex ? "is-current" : ""}"
          type="button"
          data-scene="${index}"
          style="--card-accent: ${escapeHtml(scene.accent)}"
        >
          <span class="chapter-card-number">${escapeHtml(scene.number)}</span>
          <span class="chapter-card-kicker">${escapeHtml(scene.label)} · ${escapeHtml(
            scene.focus.toUpperCase()
          )}</span>
          <h3 class="chapter-card-title">${escapeHtml(scene.chapter)}</h3>
          <p class="chapter-card-subtitle">${escapeHtml(scene.subtitle)}</p>
          <span class="chapter-card-footer">
            <span>${index === currentIndex ? "NOW READING" : "TURN TO SCENE"}</span>
            <span class="chapter-card-arrow" aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6 12h11M13 7l5 5-5 5"></path></svg>
            </span>
          </span>
        </button>
      `
    )
    .join("");
};

const renderScene = (index) => {
  const scene = getScene(index);
  currentIndex = index;
  currentLine = -1;

  $("#leftSceneNumber").textContent = scene.number;
  $("#sceneEyebrow").textContent = scene.intro.eyebrow;
  $("#sceneTitle").textContent = scene.chapter;
  $("#sceneSubtitle").textContent = scene.subtitle;
  $("#sceneIntroEn").textContent = scene.intro.english;
  $("#sceneIntroZh").textContent = scene.intro.chinese;
  $("#focusLabel").textContent = scene.focus;
  $("#leftFolio").textContent = `— ${index * 2 + 2} —`;
  $("#rightFolio").textContent = `— ${index * 2 + 3} —`;
  $("#scenePlaque").textContent = `SCENE ${scene.number} · ${scene.chapter.toUpperCase()}`;
  $("#dialogueTitle").textContent = scene.subtitle;
  $("#dialogueIntro").textContent = `${scene.focus} · ${scene.dialogue.length} lines · click any line to listen`;
  $("#currentPageNumber").textContent = scene.number;
  $("#progressFill").style.transform = `translateX(${index * 100}%)`;
  document.documentElement.style.setProperty("--scene-accent", scene.accent);

  renderVocabulary(scene);
  renderPhrases(scene);
  renderDialogue(scene);
  renderCharacterRoster(scene);
  renderContents();

  leftPage.querySelector(".page-inner").scrollTop = 0;
  rightPage.querySelector(".page-inner").scrollTop = 0;
  dialogueList.scrollTop = 0;
  clearLine();
};

const goToScene = async (index) => {
  if (!book || book.state !== "reading" || index === currentIndex) return;
  closeAllModals();
  closeVocab();
  closeHelp();
  const direction = index > currentIndex ? "next" : "previous";
  await book.turnTo(index, direction);
};

const navigate = (step) => {
  const next = Math.max(0, Math.min(scenes.length - 1, currentIndex + step));
  if (next !== currentIndex) goToScene(next);
};

const openModal = (modal) => {
  closeVocab();
  closeHelp();
  lastFocusedElement = document.activeElement;
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  const focusable = modal.querySelector("button, [href], input, [tabindex]:not([tabindex='-1'])");
  window.setTimeout(() => focusable?.focus(), 80);
};

const closeModal = (modal) => {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  if (lastFocusedElement instanceof HTMLElement) lastFocusedElement.focus?.();
};

const closeAllModals = () => {
  [contentsModal, practiceModal].forEach((modal) => {
    if (modal.classList.contains("is-open")) closeModal(modal);
  });
};

const closeVocab = () => {
  if (vocabPopover.hidden) return;
  vocabPopover.hidden = true;
  activeVocabButton?.classList.remove("is-active");
  activeVocabButton?.setAttribute("aria-expanded", "false");
  activeVocabButton = null;
};

const positionVocabPopover = () => {
  if (!activeVocabButton || vocabPopover.hidden) return;
  const rect = activeVocabButton.getBoundingClientRect();
  const width = vocabPopover.offsetWidth;
  const height = vocabPopover.offsetHeight;
  let left = rect.left + rect.width * 0.34;
  let top = rect.bottom + 9;
  if (left + width > window.innerWidth - 16) left = window.innerWidth - width - 16;
  if (left < 16) left = 16;
  if (top + height > window.innerHeight - 16) top = rect.top - height - 9;
  if (top < 16) top = 16;
  vocabPopover.style.left = `${left}px`;
  vocabPopover.style.top = `${top}px`;
};

const showVocab = (item, button) => {
  activeVocabButton?.classList.remove("is-active");
  activeVocabButton?.setAttribute("aria-expanded", "false");
  activeVocabButton = button;
  button.classList.add("is-active");
  button.setAttribute("aria-expanded", "true");
  $("#vocabPart").textContent = item.part;
  $("#vocabPhonetic").textContent = item.phonetic;
  $("#vocabWord").textContent = item.word;
  $("#vocabChinese").textContent = item.chinese;
  $("#vocabMeaning").textContent = item.meaning;
  $("#vocabExample").textContent = item.example;
  vocabPopover.hidden = false;
  requestAnimationFrame(positionVocabPopover);
};

const closeHelp = () => {
  helpPopover.hidden = true;
};

const toggleHelp = () => {
  const isOpen = !helpPopover.hidden;
  closeVocab();
  if (isOpen) {
    closeHelp();
  } else {
    helpPopover.hidden = false;
  }
};

const renderPracticeSteps = () => {
  if (!practice) return;
  practiceSteps.innerHTML = practice.practice.steps
    .map((_, index) => {
      const done = practice.completed || index < practice.stepIndex;
      const current = !practice.completed && index === practice.stepIndex;
      return `<span class="practice-step-dot ${done ? "is-done" : ""} ${
        current ? "is-current" : ""
      }"></span>`;
    })
    .join("");
};

const renderPractice = () => {
  if (!practice) return;
  renderPracticeSteps();
  const scene = getScene(currentIndex);
  const total = practice.practice.steps.length;
  const score = practiceScore(practice);
  const answered = practice.results.length;

  if (practice.completed) {
    practiceBody.innerHTML = `
      <div class="practice-complete">
        <span class="practice-complete-mark">${score} / ${total}</span>
        <h3>${score === total ? "A conversation well kept." : "Every try adds a little fluency."}</h3>
        <p>
          你完成了 ${total} 个情景选择，答对 ${score} 题。
          现在回到立体场景，再听一遍这段对话吧。
        </p>
      </div>
      <div class="practice-footer">
        <span class="practice-score">${
          score === total ? "Perfect round · 全部正确" : "Keep listening, keep speaking."
        }</span>
        <div>
          <button class="practice-next" type="button" data-practice-restart>再练一次</button>
          <button class="practice-next" type="button" data-practice-close>回到对话</button>
        </div>
      </div>
    `;
    return;
  }

  const step = practice.practice.steps[practice.stepIndex];
  const speaker = scene.characters[step.speaker];
  const selected = practice.selectedOption;
  const selectedOption = selected !== null ? step.options[selected] : null;

  practiceBody.innerHTML = `
    <div class="practice-speaker">
      <span class="practice-avatar" style="--speaker-color:${escapeHtml(speaker.color)}">${escapeHtml(
        speaker.name.charAt(0)
      )}</span>
      <div>
        <strong>${escapeHtml(speaker.name)} · ${escapeHtml(speaker.role)}</strong>
        <small>${escapeHtml(practice.practice.title)}</small>
      </div>
    </div>
    <p class="practice-prompt">${escapeHtml(step.prompt)}</p>
    <p class="practice-prompt-zh">${escapeHtml(step.zh)}</p>
    <div class="practice-options">
      ${step.options
        .map((option, index) => {
          const isSelected = selected === index;
          const revealCorrect = selected !== null && option.correct;
          const revealWrong = isSelected && !option.correct;
          return `
            <button
              class="practice-option ${revealCorrect ? "is-correct" : ""} ${
                revealWrong ? "is-wrong" : ""
              }"
              type="button"
              data-option="${index}"
              ${selected !== null ? "disabled" : ""}
            >
              <span class="option-key">${String.fromCharCode(65 + index)}</span>
              <span class="option-copy">
                <strong>${escapeHtml(option.text)}</strong>
                <small>${escapeHtml(option.zh)}</small>
              </span>
            </button>
          `;
        })
        .join("")}
    </div>
    <div class="practice-feedback ${selected !== null ? "is-visible" : ""}">
      ${selectedOption ? escapeHtml(selectedOption.feedback) : "选择一个最自然的回答。"}
    </div>
    <div class="practice-footer">
      <span class="practice-score">Step ${practice.stepIndex + 1} / ${total} · ${score} correct</span>
      <button class="practice-next" type="button" id="practiceNext" ${selected === null ? "disabled" : ""}>
        ${practice.stepIndex + 1 === total ? "完成练习" : "下一题"}
        <svg viewBox="0 0 24 24"><path d="M6 12h11M13 7l5 5-5 5"></path></svg>
      </button>
    </div>
  `;
  practiceBody.dataset.answered = answered;
};

const startPractice = () => {
  const scene = getScene(currentIndex);
  practice = createPracticeSession(scene.practice);
  renderPractice();
  openModal(practiceModal);
};

const bindEvents = () => {
  openBookButton.addEventListener("click", () => book?.openBook());

  $("#contentsButton").addEventListener("click", () => {
    renderContents();
    openModal(contentsModal);
  });

  $("#contentsList").addEventListener("click", (event) => {
    const card = event.target.closest("[data-scene]");
    if (!card) return;
    const index = Number(card.dataset.scene);
    closeModal(contentsModal);
    if (index !== currentIndex) goToScene(index);
  });

  document.querySelectorAll("[data-close-modal]").forEach((element) => {
    element.addEventListener("click", () => {
      const name = element.dataset.closeModal;
      if (name === "contents") closeModal(contentsModal);
      if (name === "practice") closeModal(practiceModal);
    });
  });

  prevPageButton.addEventListener("click", () => navigate(-1));
  nextPageButton.addEventListener("click", () => navigate(1));
  sceneSidePrev.addEventListener("click", () => navigate(-1));
  sceneSideNext.addEventListener("click", () => navigate(1));
  $("#resetViewButton").addEventListener("click", () => {
    book?.resetView();
    showToast("视角已回到书页中央。", 1500);
  });

  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    speech.setEnabled(soundEnabled);
    updateSoundUI();
    if (!soundEnabled) {
      captionPlay.classList.remove("is-speaking");
      book?.stopTalking();
      showToast("声音已关闭，字幕与对话仍可阅读。");
    } else {
      showToast("声音已打开：" + (speech.supported ? "英文朗读已就绪。" : "浏览器不支持语音合成。"));
    }
  });

  $("#helpButton").addEventListener("click", toggleHelp);
  $("#practiceButton").addEventListener("click", startPractice);
  $("#practiceClose").addEventListener("click", () => closeModal(practiceModal));
  $("#vocabClose").addEventListener("click", closeVocab);
  $("#vocabSay").addEventListener("click", () => {
    if (activeVocabButton) {
      const index = Number(activeVocabButton.dataset.vocab);
      const item = getScene(currentIndex).vocabulary[index];
      if (item) speech.speakWord(item.word);
    }
  });

  characterRoster.addEventListener("click", (event) => {
    const button = event.target.closest("[data-character]");
    if (button) selectCharacter(button.dataset.character);
  });

  dialogueList.addEventListener("click", (event) => {
    const line = event.target.closest("[data-line]");
    if (!line) return;
    const playButton = event.target.closest("[data-play-line]");
    const index = Number(playButton?.dataset.playLine ?? line.dataset.line);
    activateLine(index);
  });

  dialogueList.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    const line = event.target.closest(".dialogue-line");
    if (!line || event.target.closest("button")) return;
    event.preventDefault();
    event.stopPropagation();
    activateLine(Number(line.dataset.line));
  });

  vocabList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-vocab]");
    if (!button) return;
    const scene = getScene(currentIndex);
    const item = scene.vocabulary[Number(button.dataset.vocab)];
    if (item) showVocab(item, button);
  });

  captionPlay.addEventListener("click", () => {
    if (currentLine >= 0) activateLine(currentLine);
  });
  $("#captionNext").addEventListener("click", advanceLine);

  practiceBody.addEventListener("click", (event) => {
    const option = event.target.closest("[data-option]");
    if (option && practice && practice.selectedOption === null) {
      const optionIndex = Number(option.dataset.option);
      practice = choosePracticeAnswer(practice, optionIndex);
      renderPractice();
      const step = practice.practice.steps[practice.stepIndex];
      const chosen = step.options[optionIndex];
      if (chosen && soundEnabled) speech.speak(chosen.text, { rate: 0.86 });
      return;
    }
    if (event.target.closest("#practiceNext") && practice?.selectedOption !== null) {
      practice = advancePractice(practice);
      renderPractice();
      return;
    }
    if (event.target.closest("[data-practice-restart]")) {
      startPractice();
      return;
    }
    if (event.target.closest("[data-practice-close]")) {
      closeModal(practiceModal);
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (!vocabPopover.hidden && !vocabPopover.contains(event.target) && !event.target.closest("[data-vocab]")) {
      closeVocab();
    }
    if (!helpPopover.hidden && !helpPopover.contains(event.target) && !event.target.closest("#helpButton")) {
      closeHelp();
    }
  });

  window.addEventListener("resize", () => positionVocabPopover());
  window.addEventListener("scroll", closeVocab, { passive: true });
  leftPage.querySelector(".page-inner").addEventListener("scroll", closeVocab, { passive: true });
  rightPage.querySelector(".page-inner").addEventListener("scroll", closeVocab, { passive: true });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!vocabPopover.hidden) closeVocab();
      else if (!helpPopover.hidden) closeHelp();
      else if (practiceModal.classList.contains("is-open")) closeModal(practiceModal);
      else if (contentsModal.classList.contains("is-open")) closeModal(contentsModal);
      return;
    }
    if (event.target.closest("input, textarea, select")) return;
    if (app.dataset.state !== "reading") return;
    if (event.key === "ArrowRight") navigate(1);
    if (event.key === "ArrowLeft") navigate(-1);
    if (event.key === " " && currentLine >= 0) {
      event.preventDefault();
      activateLine(currentLine);
    }
  });
};

const setupBook = () => {
  book = new EverydayBook($("#webglStage"));
  book.setCallbacks({
    getScene: (index) => getScene(index),
    getSceneCount: () => scenes.length,
    onOpeningStart: () => {
      app.dataset.state = "opening";
      openBookButton.disabled = true;
      speech.cancel();
    },
    onOpened: () => {
      app.dataset.state = "reading";
      readerShell.setAttribute("aria-hidden", "false");
      renderScene(currentIndex);
      setControlsBusy(false);
      window.setTimeout(() => {
        showToast("点击立体人物或右侧台词，开始这段对话。", 3000);
      }, 750);
    },
    onCharacterClick: (characterId) => selectCharacter(characterId),
    onTurnStart: () => {
      app.dataset.state = "turning";
      app.classList.add("is-turning");
      speech.cancel();
      book.stopTalking();
      clearLine();
      setControlsBusy(true);
    },
    onSceneSwap: (index) => {
      renderScene(index);
    },
    onTurnEnd: (index) => {
      currentIndex = index;
      app.dataset.state = "reading";
      app.classList.remove("is-turning");
      setControlsBusy(false);
    }
  });
};

const finishLoading = () => {
  window.setTimeout(() => loadingScreen.classList.add("is-hidden"), 500);
};

const boot = () => {
  updateSoundUI();
  renderContents();
  bindEvents();
  try {
    setupBook();
    finishLoading();
  } catch (error) {
    console.error("Everyday English failed to start:", error);
    loadingScreen.classList.add("is-hidden");
    fatalError.hidden = false;
  }
};

boot();
