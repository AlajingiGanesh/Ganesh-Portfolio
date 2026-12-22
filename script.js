/* ================================================================= */
/* === CURTAIN AND UNLOCK ANIMATION LOGIC === */
/* ================================================================= */
/*
This section handles the curtain, lock, and key animations that play when the page loads.
It also includes the logic for the falling flower animation.
*/
/* 🕒 Automatic Entry Logic */
document.addEventListener("DOMContentLoaded", function () {
    const loader = document.getElementById("unlock-container");
    const leftCurtain = document.getElementById("curtain-left");
    const rightCurtain = document.getElementById("curtain-right");
    const skillToggles = document.querySelectorAll(".skill-toggle");
    const introName = document.querySelector(".intro-name");
    const hero = document.querySelector(".navbar-video-container");
    const heroVideos = hero ? [...hero.querySelectorAll(".video-bg")] : [];
    const soundToggle = hero?.querySelector(".hero-sound-toggle");

    if (hero && heroVideos.length === 2 && soundToggle) {
        let activeVideoIndex = 0;
        let soundEnabled = false;

        const playActiveVideo = () => {
            const activeVideo = heroVideos[activeVideoIndex];
            activeVideo.muted = !soundEnabled;
            activeVideo.play().catch((error) => {
                console.error("Unable to play the hero video.", error);
            });
        };

        window.muteNavbarVideos = () => {
            soundEnabled = false;
            hero.classList.remove("sound-enabled");
            heroVideos.forEach((video) => {
                video.muted = true;
            });
            soundToggle.setAttribute("aria-pressed", "false");
            soundToggle.setAttribute("aria-label", "Enable video sound");
            soundToggle.textContent = "Enable sound";
        };

        heroVideos.forEach((video, index) => {
            video.muted = true;
            video.addEventListener("error", () => {
                console.error(`Unable to load hero video ${index + 1}.`, video.error);
            });
            video.addEventListener("ended", () => {
                if (index !== activeVideoIndex) return;
                video.classList.remove("is-active");
                activeVideoIndex = (activeVideoIndex + 1) % heroVideos.length;
                const nextVideo = heroVideos[activeVideoIndex];
                nextVideo.currentTime = 0;
                nextVideo.classList.add("is-active");
                playActiveVideo();
            });
        });

        soundToggle.addEventListener("click", () => {
            soundEnabled = !soundEnabled;
            hero.classList.toggle("sound-enabled", soundEnabled);
            heroVideos.forEach((video) => {
                video.muted = !soundEnabled;
            });
            soundToggle.setAttribute("aria-pressed", String(soundEnabled));
            soundToggle.setAttribute("aria-label", soundEnabled ? "Mute video sound" : "Enable video sound");
            soundToggle.textContent = soundEnabled ? "Mute sound" : "Enable sound";
            playActiveVideo();
        });

        if (document.body.classList.contains("portfolio-ready")) {
            playActiveVideo();
        } else {
            document.addEventListener("portfolio:ready", playActiveVideo, { once: true });
        }
    }

    if (introName) {
        const words = introName.textContent.trim().split(/\s+/);
        introName.replaceChildren();
        let glyphIndex = 0;
        words.forEach((word, wordIndex) => {
            if (wordIndex > 0) introName.append(document.createTextNode(" "));
            for (const character of word) {
                const glyph = document.createElement("span");
                glyph.className = "intro-glyph";
                glyph.dataset.glyph = character;
                glyph.textContent = character;
                glyph.style.setProperty("--glyph-index", glyphIndex++);
                introName.appendChild(glyph);
            }
        });
    }

    skillToggles.forEach((toggle) => {
        toggle.addEventListener("click", () => {
            const expanded = toggle.getAttribute("aria-expanded") === "true";
            const skillList = document.getElementById(toggle.getAttribute("aria-controls"));
            if (!skillList) return;
            if (!expanded) {
                skillToggles.forEach((otherToggle) => {
                    if (otherToggle === toggle) return;
                    otherToggle.setAttribute("aria-expanded", "false");
                    const otherList = document.getElementById(otherToggle.getAttribute("aria-controls"));
                    if (otherList) otherList.hidden = true;
                });
            }
            toggle.setAttribute("aria-expanded", String(!expanded));
            skillList.hidden = expanded;
        });
    });

    const introDuration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 700 : 6500;
    window.setTimeout(() => {
        leftCurtain?.classList.add("curtain-open-left");
        rightCurtain?.classList.add("curtain-open-right");
        loader?.classList.add("intro-hidden");

        window.setTimeout(() => {
            if (loader) loader.style.display = "none";
            document.getElementById("main-content").style.display = "block";
            document.getElementById("chatbot-wrapper").style.display = "block";
            document.body.classList.add("portfolio-ready");
            document.dispatchEvent(new Event("portfolio:ready"));
            document.body.style.overflow = "auto";
            if (typeof createFlowers === "function") createFlowers();
        }, 500);
    }, introDuration);
});

function openResume() {
    document.getElementById("resumeDialog").showModal();
}

function closeResume() {
    document.getElementById("resumeDialog").close();
}


/* ================================================================= */
/* === SMART RESUME CHATBOT LOGIC === */
/* ================================================================= */
/*
This section contains the logic for the smart resume chatbot.
It loads a PDF, processes the text, and provides answers to user questions
based on a predefined set of questions and answers.
*/

// ===== Resume-driven Q&A + Smart Options =====
// Facts pulled from your uploaded resume and prior mappings
const resumeData = {
  objective: "I’m Alajingi Ganesh, a Computer Science and Engineering graduate from IIIT Tiruchirappalli (2022–2026). I enjoy building practical web applications and AI-powered projects. I’m interested in entry-level software development, AI and data-focused roles.",
  education: "B.Tech in Computer Science and Engineering, IIIT Tiruchirappalli, 2022–2026; graduated on 5 May 2026. CGPA: 6.80. Intermediate MPC: 93.9% at Sri Chaitanya Junior College. SSC: 98.0% at Sri Vijaya Bharathi High School.",
  experience: "I completed a Web Development Internship at IStudio (May–August 2025), working with HTML, CSS, JavaScript, Bootstrap and PHP. I also completed the CodSoft Artificial Intelligence Virtual Internship (June–July 2026). During CodSoft, I built a rule-based chatbot, a Tic-Tac-Toe game using Minimax with alpha-beta pruning, and a movie recommendation system using TF-IDF. Both internships strengthened my practical development, debugging and project-building skills.",
  internships: "IStudio — Web Development Intern, May–August 2025. CodSoft — Artificial Intelligence Virtual Internship, June–July 2026.",
  projects: [
    { name: "AI Resume Analyzer & ATS Optimizer", stack: "HTML, CSS, JavaScript, Python, FastAPI, Groq LLM API", points: ["Upload and analyze PDF resumes with AI feedback", "ATS-focused suggestions, resume rewriting and skill-gap guidance", "Mock interview support and PDF report export", "Frontend hosted on GitHub Pages and backend on Render"] },
    { name: "Smart Dietary Analysis System", stack: "Python, Streamlit, PyTorch, EfficientNetV2-S, OpenCV", points: ["Food image classification across 101 Food-101 categories", "EfficientNetV2-S with GeM pooling", "Reported model accuracy: 87.62%", "Displays food classification and nutrition information"] },
    { name: "Codex — Coding Contest Platform", stack: "React, Vite, Tailwind CSS, Express, MongoDB, JWT", points: ["Full-stack coding contest platform", "Authentication and role-based workflows", "Contest and leaderboard interface"] },
    { name: "IIIT Trichy Voice-Enabled Chatbot", stack: "Web technologies and conversational UI", points: ["Built a chatbot experience for institute-related queries", "Includes voice-oriented interaction and chat history"] },
    { name: "E-commerce Website", stack: "HTML, CSS, JavaScript, Bootstrap", points: ["Responsive product browsing and category navigation", "Search and cart interactions"] },
    { name: "Employee Attendance & Analytics", stack: "FastAPI, Python, MongoDB, Streamlit, Pydantic", points: ["Employee and attendance management", "Attendance corrections with audit history", "Workforce analytics and department summaries", "Automated API tests with pytest and HTTPX"] },
    { name: "Creative Solutions AI Assistant", stack: "Next.js, React, TypeScript, Tailwind CSS, OpenAI API", points: ["Website-grounded chatbot using retrieval", "Source links and grounded responses", "Responsive chat UI with voice input and themes", "Hosted on Vercel"] },
    { name: "Employee Management System", stack: "Java, Java Swing, JDBC, MySQL", points: ["Desktop employee records application", "CRUD operations, validation and ID generation", "MySQL database integration"] },
    { name: "Custom Ray Tracing Engine", stack: "C++, CMake, MinGW GCC", points: ["CPU ray tracing and recursive path tracing", "Custom triangle, pyramid, cube and OBJ mesh support", "Texture mapping, glass and metal materials"] },
    { name: "Smart Expense Tracker API", stack: "Python, FastAPI, Pydantic, JSON storage", points: ["Create, list, filter and delete expenses", "Calculate totals overall and by category", "Input validation and pytest test suite"] }
  ],
  certifications: "Certifications include Web Development Internship, Java training, ICAT participation, and the CodSoft Artificial Intelligence Virtual Internship certificate.",
  achievements: "I participated in the Freshers' Party Night Challenge under the Google Student Ambassador Program 2026, and was part of the college Carroms, Cricket and Kabaddi Cup-winning teams. I also served as School Pupil Leader for two years, coordinated Carrom Club activities, and coordinated dance activities for two years.",
  activities: "Freshers' Party Night Challenge – Google Student Ambassador Program 2026, college Carroms/Cricket/Kabaddi Cups, School Pupil Leader for two years, Carrom Coordinator and Dance Coordinator for two years.",
  skillsCore: "Python, SQL, JavaScript, HTML, CSS",
  skillsPlus: "Pandas, NumPy, Excel, MySQL, MongoDB, FastAPI, REST APIs, Pydantic, PyTorch, OpenCV, Scikit-learn, Generative AI, LLMs, Prompt Engineering, Groq API, Streamlit, Git and GitHub.",
  languagesSpoken: "English, Telugu and Hindi.",
  aim: "To grow as a software engineer and build useful products, especially across software development, AI and data-driven applications.",
  contact: { location: "Hyderabad, India", email: "ganeshalajingi123@gmail.com", linkedin: "https://www.linkedin.com/in/alajingiganesh", github: "https://github.com/AlajingiGanesh", portfolio: "https://alajingiganesh.github.io/Ganesh-Portfolio/", leetcode: "ADD_YOUR_LEETCODE_PROFILE_URL" },
  strengths: "I learn quickly, understand new concepts well, use AI tools thoughtfully to accelerate development, and enjoy turning ideas into working projects. I value teamwork, persistence and continuous improvement.",
  weaknesses: "I am continuing to improve my coding problem-solving speed and independent implementation skills through regular practice.",
  challengeStory: "One challenge was debugging an older AI Resume Analyzer when an API integration stopped working. I traced the issue to an outdated Groq model configuration and updated the integration and error handling.",
  workStyle: "I work best in a collaborative environment where I can learn from experienced teammates, contribute to real tasks and gradually take ownership.",
  relocation: "Open to suitable opportunities and relocation based on the role.",
  availability: "Available for suitable entry-level full-time opportunities."
};

// (Keeps your existing variables)
let resumeText = "";

// ===== Startup: greet + enable inputs + show options =====
function loadResume() {
  const question = document.getElementById("question");
  const askBtn = document.getElementById("askBtn");
  if (question) question.disabled = false;
  if (askBtn) askBtn.disabled = false;
  appendMessage("Bot", "Hi! I’m Cherry 🤖 — Ganesh’s portfolio assistant. Cherry is Ganesh’s nickname. Ask me about his projects, skills, internships, achievements or profile links.");
  showDefaultOptions();
}

// ===== Quick question chips =====
function showDefaultOptions() {
  const chat = document.getElementById("chat");

  const options = [
    "Tell me about Ganesh", "Education and CGPA", "Internship experience", "List your projects",
    "Explain the AI Resume Analyzer", "Explain the Smart Dietary Analysis project", "Technical skills",
    "Which AI tools and technologies have you used?", "Achievements and activities", "Certifications",
    "GitHub, LinkedIn and LeetCode links", "Tell me about leadership activities", "Sports achievements", "How can I contact you?", "What are your strengths?", "What are you improving?"
  ];

  const container = document.createElement("div");
  container.className = "bot-options";
  options.forEach((opt) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerText = opt;
    btn.onclick = () => {
      appendMessage("User", opt);
      const a = smartAnswer(opt);
      typeBotResponse(a);
    };
    container.appendChild(btn);
  });
  chat.appendChild(container);
  chat.scrollTop = chat.scrollHeight;
}

// ===== Core smart answer (expanded) =====
function smartAnswer(q) {
  const question = q.toLowerCase();
  if (includesAny(question, ["about", "who are you", "introduce", "yourself"]) && !includesAny(question, ["project", "intern", "experience", "skill", "education", "certificate", "achievement", "leadership", "activity", "sport", "carrom", "cricket", "kabaddi"])) return resumeData.objective;
  if (includesAny(question, ["education", "study", "college", "cgpa", "graduation", "degree"])) return resumeData.education;
  if (includesAny(question, ["internship", "intern", "experience", "work experience"])) return resumeData.experience;
  if (includesAny(question, ["skill", "technology", "tech stack", "programming language", "tools"])) return `Core skills: ${resumeData.skillsCore}.\nAdditional tools: ${resumeData.skillsPlus}`;
  if (includesAny(question, ["resume analyzer", "ats", "groq"])) return detailProject("AI Resume Analyzer");
  if (includesAny(question, ["dietary", "food", "efficientnet", "nutrition"])) return detailProject("Smart Dietary Analysis System");
  if (includesAny(question, ["codex", "contest platform"])) return detailProject("Codex");
  if (includesAny(question, ["employee attendance", "attendance analytics"])) return detailProject("Employee Attendance");
  if (includesAny(question, ["creative solutions", "website grounded", "creative assistant"])) return detailProject("Creative Solutions AI Assistant");
  if (includesAny(question, ["employee management system", "java swing"])) return detailProject("Employee Management System");
  if (includesAny(question, ["ray tracing", "ray tracer"])) return detailProject("Custom Ray Tracing Engine");
  if (includesAny(question, ["expense tracker", "smart expense"])) return detailProject("Smart Expense Tracker API");
  if (includesAny(question, ["project", "projects"])) return formatProjects(resumeData.projects);
  if (includesAny(question, ["certificate", "certification"])) return resumeData.certifications;
  if (includesAny(question, ["achievement", "award", "sports"])) return resumeData.achievements;
  if (includesAny(question, ["activity", "leadership", "club", "school pupil leader", "dance coordinator", "carrom", "sprintathon", "kabaddi", "cricket"])) return resumeData.activities + "\n\nAchievements: " + resumeData.achievements;
  if (includesAny(question, ["language", "speak"])) return resumeData.languagesSpoken;
  if (includesAny(question, ["goal", "aim", "career"])) return resumeData.aim;
  if (includesAny(question, ["leetcode"])) return `LeetCode profile: ${resumeData.contact.leetcode === "ADD_YOUR_LEETCODE_PROFILE_URL" ? "Please add your personal LeetCode profile URL in script.js (resumeData.contact.leetcode)." : resumeData.contact.leetcode}\nGitHub: ${resumeData.contact.github}\nLinkedIn: ${resumeData.contact.linkedin}`;
  if (includesAny(question, ["github", "linkedin", "profile link", "portfolio link", "portfolio", "my website", "social link"])) return `GitHub: ${resumeData.contact.github}\nLinkedIn: ${resumeData.contact.linkedin}\nPortfolio: ${resumeData.contact.portfolio}\nLeetCode: ${resumeData.contact.leetcode === "ADD_YOUR_LEETCODE_PROFILE_URL" ? "Add your personal LeetCode URL in script.js" : resumeData.contact.leetcode}`;
  if (includesAny(question, ["contact", "email", "phone", "reach", "whatsapp"])) return `Email: ${resumeData.contact.email}\nWhatsApp: +91 73307 67553\nLocation: ${resumeData.contact.location}`;
  if (includesAny(question, ["strength", "good at"])) return resumeData.strengths;
  if (includesAny(question, ["weakness", "improve", "challenge"])) return resumeData.weaknesses;
  if (includesAny(question, ["work environment", "team", "collaboration"])) return resumeData.workStyle;
  if (includesAny(question, ["relocation", "relocate"])) return resumeData.relocation;
  if (includesAny(question, ["availability", "join", "notice"])) return resumeData.availability;
  if (includesAny(question, ["why should we hire", "hire you"])) return "I bring hands-on project experience across web development, Python and AI integrations. I learn quickly, work collaboratively and focus on building useful solutions while continuing to strengthen my fundamentals.";
  return "I can help with questions about Ganesh’s education, internships, projects, technical skills, certificates, achievements and contact details. Try asking about one of these topics.";
}

// ===== Helpers =====
function includesAny(text, keys) {
  return keys.some((k) => text.includes(k));
}

function formatProjects(list) {
  return list
    .map(
      (p, i) =>
        `${i + 1}. ${p.name} — ${p.stack}\n   • ${p.points.join("\n   • ")}`
    )
    .join("\n\n");
}

function detailProject(name) {
  const p = resumeData.projects.find((x) => x.name.toLowerCase().includes(name.toLowerCase()));
  if (!p) return "Project details not found.";
  return `${p.name} — ${p.stack}\n• ${p.points.join("\n• ")}`;
}

// ===== Your existing functions remain unchanged below =====

// Open/close
let chatbotState = "closed";

function playChatbotTransition(direction) {
  const box = document.getElementById("chatbox");
  const interfacePanel = document.getElementById("chatInterface");
  const video = document.getElementById("chatTransitionVideo");
  if (!box || !interfacePanel || !video) {
    console.error("Unable to find the chatbot transition elements.");
    chatbotState = direction === "opening" ? "open" : "closed";
    return;
  }

  const isOpening = direction === "opening";
  let finished = false;
  const finishTransition = () => {
    if (finished) return;
    finished = true;
    video.removeEventListener("ended", finishTransition);
    video.removeEventListener("error", handleVideoError);
    video.pause();
    box.classList.remove("chatbox-transitioning");
    interfacePanel.setAttribute("aria-hidden", String(!isOpening));
    box.setAttribute("aria-hidden", String(!isOpening));
    if (isOpening) {
      chatbotState = "open";
      document.getElementById("question")?.focus();
    } else {
      box.classList.remove("chatbox-open");
      box.style.display = "none";
      chatbotState = "closed";
    }
  };
  const handleVideoError = () => {
    console.error(`Unable to play the chatbot ${direction} video.`, video.error);
    finishTransition();
  };

  box.style.display = "flex";
  box.setAttribute("aria-hidden", "true");
  interfacePanel.setAttribute("aria-hidden", "true");
  box.classList.add("chatbox-open", "chatbox-transitioning");
  video.addEventListener("ended", finishTransition);
  video.addEventListener("error", handleVideoError);
  video.src = isOpening ? "intro_cherry.mp4" : "exit_cherry.mp4";
  video.load();
  video.play().catch((error) => {
    console.error(`Unable to start the chatbot ${direction} video.`, error);
    finishTransition();
  });
}

function openChatbot() {
  if (chatbotState !== "closed") return;
  window.muteNavbarVideos?.();
  chatbotState = "opening";
  playChatbotTransition("opening");
}

function closeChatbot() {
  if (chatbotState !== "open") return;
  appendMessage("Bot", "Thank you for your time!");
  chatbotState = "closing";
  playChatbotTransition("closing");
}

// TTS
function speakText(text) {
  if ("speechSynthesis" in window && text.length < 300) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1;
    speechSynthesis.speak(utter);
  }
}

// Circular navigation for mobile and tablet.
const mobileWheel = document.getElementById("mobileWheel");
const wheelToggle = document.getElementById("wheelToggle");
const wheelMenu = document.getElementById("wheelMenu");
let wheelCloseTimer = 0;
let wheelRotation = 0;

function closeMobileWheel(animate) {
  if (!mobileWheel || !wheelToggle || !wheelMenu || !mobileWheel.classList.contains("wheel-open")) return;
  wheelToggle.setAttribute("aria-expanded", "false");
  wheelToggle.setAttribute("aria-label", "Open circular navigation");
  if (animate) {
    if (wheelCloseTimer) return;
    mobileWheel.classList.add("wheel-closing");
    wheelCloseTimer = window.setTimeout(() => {
      mobileWheel.classList.remove("wheel-open", "wheel-closing");
      wheelToggle.textContent = "☰";
      wheelMenu.style.removeProperty("--wheel-rotation");
      wheelRotation = 0;
      wheelCloseTimer = 0;
    }, 2000);
    return;
  }
  window.clearTimeout(wheelCloseTimer);
  wheelCloseTimer = 0;
  mobileWheel.classList.remove("wheel-open", "wheel-closing");
  wheelToggle.textContent = "☰";
  wheelMenu.style.removeProperty("--wheel-rotation");
  wheelRotation = 0;
}

window.closeMobileWheel = closeMobileWheel;

if (mobileWheel && wheelToggle && wheelMenu) {
  let wheelButtonDragging = false;
  let wheelButtonMoved = false;
  let suppressWheelClick = false;
  let activeWheelButtonPointer = null;
  let wheelButtonStartX = 0;
  let wheelButtonStartY = 0;
  let wheelButtonLeft = 0;
  let wheelButtonTop = 0;
  const positionWheelAt = (left, top) => {
    const buttonCenterX = left + wheelToggle.offsetWidth / 2;
    const buttonCenterY = top + wheelToggle.offsetHeight / 2;
    const menuHalfWidth = wheelMenu.offsetWidth / 2;
    const menuHalfHeight = wheelMenu.offsetHeight / 2;
    const wheelCenterX = window.innerWidth < menuHalfWidth * 2
      ? window.innerWidth / 2
      : Math.max(menuHalfWidth, Math.min(window.innerWidth - menuHalfWidth, buttonCenterX));
    const wheelCenterY = window.innerHeight < menuHalfHeight * 2
      ? window.innerHeight / 2
      : Math.max(menuHalfHeight, Math.min(window.innerHeight - menuHalfHeight, buttonCenterY));
    mobileWheel.style.setProperty("--wheel-center-x", `${buttonCenterX - wheelCenterX}px`);
    mobileWheel.style.setProperty("--wheel-center-y", `${wheelCenterY - buttonCenterY}px`);
    wheelToggle.style.left = `${left}px`;
    wheelToggle.style.top = `${top}px`;
    wheelToggle.style.right = "auto";
    wheelMenu.style.left = `${wheelCenterX - menuHalfWidth}px`;
    wheelMenu.style.top = `${wheelCenterY - menuHalfHeight}px`;
    wheelMenu.style.right = "auto";
  };

  wheelToggle.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    suppressWheelClick = false;
    const rect = wheelToggle.getBoundingClientRect();
    wheelButtonLeft = rect.left;
    wheelButtonTop = rect.top;
    wheelButtonStartX = event.clientX;
    wheelButtonStartY = event.clientY;
    wheelButtonMoved = false;
    wheelButtonDragging = true;
    activeWheelButtonPointer = event.pointerId;
    mobileWheel.classList.add("wheel-dragging");
    wheelToggle.setPointerCapture(event.pointerId);
  });
  document.addEventListener("pointermove", (event) => {
    if (!wheelButtonDragging || event.pointerId !== activeWheelButtonPointer) return;
    const deltaX = event.clientX - wheelButtonStartX;
    const deltaY = event.clientY - wheelButtonStartY;
    if (!wheelButtonMoved && Math.hypot(deltaX, deltaY) < 8) return;
    wheelButtonMoved = true;
    const rect = wheelToggle.getBoundingClientRect();
    const left = Math.max(0, Math.min(window.innerWidth - rect.width, wheelButtonLeft + deltaX));
    const top = Math.max(0, Math.min(window.innerHeight - rect.height, wheelButtonTop + deltaY));
    positionWheelAt(left, top);
  });
  document.addEventListener("pointerup", (event) => {
    if (!wheelButtonDragging || event.pointerId !== activeWheelButtonPointer) return;
    wheelButtonDragging = false;
    activeWheelButtonPointer = null;
    mobileWheel.classList.remove("wheel-dragging");
    if (wheelButtonMoved) {
      suppressWheelClick = true;
    }
  });
  document.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== activeWheelButtonPointer) return;
    wheelButtonDragging = false;
    wheelButtonMoved = false;
    activeWheelButtonPointer = null;
    mobileWheel.classList.remove("wheel-dragging");
  });

  wheelToggle.addEventListener("click", (event) => {
    if (suppressWheelClick) {
      suppressWheelClick = false;
      event.preventDefault();
      return;
    }
    if (mobileWheel.classList.contains("wheel-open")) {
      closeMobileWheel(true);
      return;
    }
    window.clearTimeout(wheelCloseTimer);
    wheelCloseTimer = 0;
    mobileWheel.classList.remove("wheel-closing");
    mobileWheel.classList.add("wheel-open");
    wheelToggle.setAttribute("aria-expanded", "true");
    wheelToggle.setAttribute("aria-label", "Close circular navigation");
    wheelToggle.textContent = "×";
  });

  let wheelDragging = false;
  let wheelMoved = false;
  let activeWheelPointer = null;
  let wheelStartX = 0;
  let wheelStartY = 0;
  let previousAngle = 0;
  const pointerAngle = (event) => {
    const rect = wheelMenu.getBoundingClientRect();
    return Math.atan2(event.clientY - (rect.top + rect.height / 2), event.clientX - (rect.left + rect.width / 2)) * 180 / Math.PI;
  };
  wheelMenu.addEventListener("pointerdown", (event) => {
    if (!mobileWheel.classList.contains("wheel-open")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    wheelDragging = true;
    wheelMoved = false;
    activeWheelPointer = event.pointerId;
    wheelStartX = event.clientX;
    wheelStartY = event.clientY;
    previousAngle = pointerAngle(event);
  });
  document.addEventListener("pointermove", (event) => {
    if (!wheelDragging || event.pointerId !== activeWheelPointer) return;
    if (!wheelMoved && Math.hypot(event.clientX - wheelStartX, event.clientY - wheelStartY) < 8) return;
    wheelMoved = true;
    const angle = pointerAngle(event);
    let delta = angle - previousAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    wheelRotation += delta;
    previousAngle = angle;
    wheelMenu.style.setProperty("--wheel-rotation", `${wheelRotation}deg`);
  });
  document.addEventListener("pointerup", (event) => {
    if (!wheelDragging || event.pointerId !== activeWheelPointer) return;
    wheelDragging = false;
    activeWheelPointer = null;
    if (!wheelMoved) return;
    const nearestLink = [...wheelMenu.querySelectorAll("a")].reduce((nearest, link) => {
      const rect = link.getBoundingClientRect();
      const distance = Math.hypot(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2));
      return !nearest || distance < nearest.distance ? { link, distance } : nearest;
    }, null);
    if (!nearestLink) return;
    const href = nearestLink.link.getAttribute("href");
    const target = href && href.startsWith("#") ? document.getElementById(decodeURIComponent(href.slice(1))) : null;
    if (!target) return;
    closeMobileWheel(true);
    window.history.pushState(null, "", href);
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.addEventListener("pointercancel", (event) => {
    if (event.pointerId !== activeWheelPointer) return;
    wheelDragging = false;
    wheelMoved = false;
    activeWheelPointer = null;
  });
  wheelMenu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => closeMobileWheel(true)));
}

// Enter to ask
document.getElementById("question").addEventListener("keydown", function (e) {
  if (e.key === "Enter") askQuestion();
});

// Ask flow
function askQuestion() {
  const q = document.getElementById("question").value.trim();
  if (!q) return;
  appendMessage("User", q);
  const a = smartAnswer(q);
  typeBotResponse(a);
  document.getElementById("question").value = "";
  document.getElementById("question").focus();
}

// Convert profile URLs in Cherry's answers into safe clickable links.
function makeChatLinksClickable(element) {
  if (!element || element.dataset.linkified === "true") return;
  const raw = element.textContent || "";
  const escaped = raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  element.innerHTML = escaped.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  element.dataset.linkified = "true";
}

// Append message
function appendMessage(sender, text) {
  const msg = document.createElement("div");
  msg.className = `message ${sender === "User" ? "user-msg" : "bot-msg"}`;
  msg.innerText = text;
  makeChatLinksClickable(msg);
  document.getElementById("chat").appendChild(msg);
  document.getElementById("chat").scrollTop = 9999;
}

// Typing effect
function typeBotResponse(text) {
    const chat = document.getElementById("chat");
    const msg = document.createElement("div");
    msg.className = "message bot-msg";
    chat.appendChild(msg);

    let index = 0;
    const interval = setInterval(() => {
        if (index < text.length) {
            msg.innerText += text.charAt(index);
            chat.scrollTop = chat.scrollHeight;
            index++;
        } else {
            clearInterval(interval);
            makeChatLinksClickable(msg);

            // After typing is done → speak
            speakText(text);

            // After voice finished (approx timing = text length / speed), show "More Questions" button
            setTimeout(() => {
                showMoreQuestionsButton();
            }, Math.min(3000, text.length * 20));
        }
    }, 15);
}

function showMoreQuestionsButton() {
    const chat = document.getElementById("chat");
    const container = document.createElement("div");
    container.className = "bot-options";

    const btn = document.createElement("button");
    btn.className = "option-btn";
    btn.innerText = "➕ More Questions";
    btn.onclick = () => {
        container.remove(); // remove button
        showDefaultOptions(); // show options again
    };

    container.appendChild(btn);
    chat.appendChild(container);
    chat.scrollTop = chat.scrollHeight;
}

// Boot
loadResume();



/* ================================================================= */
/* === PROJECT NOTEBOOK LOGIC === */
/* ================================================================= */
/*
This section controls the interactive notebook popups for the projects.
It handles opening, closing, and navigating through the pages of each notebook.
*/

let currentPages = {};

function openNotebook(id) {
    document.getElementById(id).style.display = 'block';
    const pagesDiv = document.querySelector(`#${id} .pages`);
    currentPages[pagesDiv.id] = 0;
    pagesDiv.style.transform = 'translateX(0)';
    const next = document.querySelector(`#${id} .next-btn`);
    if (next) next.textContent = 'Next';
}

function closeNotebook(id) {
    document.getElementById(id).style.display = 'none';
}

function changePage(containerId, step) {
    const container = document.getElementById(containerId);
    const pages = container.querySelectorAll('.notebook-page');
    const notebook = container.closest('.notebook');
    if (!(containerId in currentPages)) currentPages[containerId] = 0;
    if (step > 0 && currentPages[containerId] >= pages.length - 1) {
        closeNotebook(notebook.id);
        return;
    }
    currentPages[containerId] = Math.max(0, Math.min(pages.length - 1, currentPages[containerId] + step));
    container.style.transform = `translateX(-${currentPages[containerId] * 100}%)`;
    const next = notebook.querySelector('.next-btn');
    if (next) next.textContent = currentPages[containerId] === pages.length - 1 ? 'Close ✕' : 'Next';
}



/* ================================================================= */
/* === EDUCATION POPUP LOGIC === */
/* ================================================================= */
/*
This section manages the popups for the education section, displaying details
and a photo gallery for each educational institution.
*/

const educationMemories = {
    school: {
        title: "School · Sri Vijaya Bharathi High School",
        description: "SSC completed in 2020 with 98.0%. School was where I first took on leadership, serving as School Pupil Leader for two years and joining activities with teachers and classmates.",
        memories: [
            { src: "school/all students.jpg", alt: "School classmates together" },
            { src: "school/scouts and guides.jpg", alt: "Scouts and Guides school activity" },
            { src: "school/me yoga.webp", alt: "School yoga activity" },
            { src: "school/me teachersday.jpg", alt: "Teachers' Day school memory" },
            { src: "school/me with principal.jpg", alt: "With the school principal" },
            { src: "school/me with pt sir.jpg", alt: "With the school physical education teacher" }
        ]
    },
    inter: {
        title: "Intermediate · Sri Chaitanya Junior Kalasala",
        description: "Completed MPC in 2022 with 93.9%. This chapter brought new friendships, classroom memories and a stronger interest in continuing my studies in computing.",
        memories: [
            { src: "inter/college.jpg", alt: "Junior college campus" },
            { src: "inter/me and frds bike.jpg", alt: "With friends during intermediate" },
            { src: "inter/me in class.jpg", alt: "In class during intermediate" },
            { src: "inter/me in clsssss.jpg", alt: "A classroom memory" },
            { src: "inter/me with frds.jpg", alt: "With intermediate classmates" },
            { src: "inter/me with snake.jpg", alt: "An outdoor memory with friends" }
        ]
    },
    btech: {
        title: "B.Tech · IIIT Tiruchirappalli",
        description: "Studied Computer Science and Engineering from 2022 to 2026 at IIIT Tiruchirappalli. College connected my interests in software and AI with real projects, student communities, sports and campus life.",
        memories: [
            { src: "college/iiitt.jpg", alt: "IIIT Tiruchirappalli" },
            { src: "college/college.jpg", alt: "College campus" },
            { src: "college/cricket winners.jpg", alt: "College cricket team celebration" },
            { src: "college/carroms cup.jpg", alt: "College Carroms Cup memory" },
            { src: "college/bday harshith.jpg", alt: "College friends celebrating" },
            { src: "college/frds.jpg", alt: "Friends at college" },
            { src: "college/cls frds.jpg", alt: "Classmates together" },
            { src: "college/mess anna.jpg", alt: "A campus life memory" },
            { src: "college/cherry.jpg", alt: "A favorite college memory" }
        ]
    }
};

let activeEducationMemory = null;

function openEduPopup(type) {
    const memory = educationMemories[type];
    if (!memory) return;
    activeEducationMemory = { memory, index: 0 };
    document.getElementById("eduBookTitle").textContent = memory.title;
    renderEducationMemory();
    const popup = document.getElementById("eduPopup");
    popup.style.display = "flex";
    popup.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}

function renderEducationMemory() {
    if (!activeEducationMemory) return;
    const { memory, index } = activeEducationMemory;
    const page = document.getElementById("eduBookPage");
    const isDescription = index === 0;
    const isLast = index === memory.memories.length;
    if (isDescription) {
        page.innerHTML = `<div class="edu-memory-intro"><span aria-hidden="true">✦</span><p>${memory.description}</p><small>Turn the page to see these memories one at a time.</small></div>`;
    } else {
        const photo = memory.memories[index - 1];
        page.innerHTML = `<figure class="edu-memory-photo"><img alt="${photo.alt}" src="${photo.src}" onclick="openImagePopup(this.src)"><figcaption>${photo.alt}</figcaption></figure>`;
    }
    page.classList.remove("edu-page-turn");
    void page.offsetWidth;
    page.classList.add("edu-page-turn");
    document.getElementById("eduPageCount").textContent = isDescription ? "Story" : `Memory ${index} of ${memory.memories.length}`;
    document.getElementById("eduPrev").hidden = isDescription;
    document.getElementById("eduNext").textContent = isLast ? "Close book" : "Next memory";
    document.getElementById("eduCloseBook").hidden = !isLast;
}

function changeEduMemory(step) {
    if (!activeEducationMemory) return;
    const { memory, index } = activeEducationMemory;
    if (step > 0 && index === memory.memories.length) {
        closeEduPopup();
        return;
    }
    activeEducationMemory.index = Math.max(0, Math.min(memory.memories.length, index + step));
    renderEducationMemory();
}

function closeEduPopup() {
    const popup = document.getElementById("eduPopup");
    if (!popup) return;
    popup.style.display = "none";
    popup.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    activeEducationMemory = null;
}

// Function to open the enlarged image popup
function openImagePopup(src) {
    const img = document.getElementById("popupImage");
    img.src = src;
    document.getElementById("imagePopup").style.display = "flex";
}

// Function to close the enlarged image popup
function closeImagePopup(event) {
    if (!event || event.target.id === "imagePopup" || event.target.id === "closePopupBtn") {
        document.getElementById("imagePopup").style.display = "none";
        document.getElementById("popupImage").removeAttribute("src");
    }
}


// Leadership and sports photo gallery. Images can be replaced or added later.
function getPdfPreviewUrl(src) {
    const url = new URL(src, window.location.href);
    url.hash = "toolbar=0&navpanes=0&view=FitH";
    return url.href;
}

const certificatePageRatios = {
    "certificates/codsoft-certificate.pdf": 576 / 405,
    "certificates/aws-certificate.pdf": 792 / 612,
    "certificates/tcs-dataplus.pdf": 859 / 612,
    "certificates/ey-certificate.pdf": 842 / 595,
    "certificates/deloitte-certificate.pdf": 842 / 595,
    "achievements/Google_fun_Certificate.pdf": 720 / 405,
    "achievements/Sprintathon.pdf": 577 / 792
};

function openAchievementGallery(title, imagePaths) {
    const modal = document.getElementById("achievementModal");
    const gallery = document.getElementById("achievementGallery");
    document.getElementById("achievementModalTitle").textContent = title;
    gallery.innerHTML = "";
    imagePaths.forEach((src) => {
        if (/\.pdf$/i.test(src)) {
            const frame = document.createElement("iframe");
            frame.src = getPdfPreviewUrl(src);
            frame.title = title + " PDF";
            frame.className = "achievement-gallery-file";
            frame.loading = "lazy";
            gallery.appendChild(frame);
            return;
        }
        const img = document.createElement("img");
        img.src = src;
        img.alt = title + " photo";
        img.loading = "lazy";
        img.onerror = () => { img.alt = "Photo to be added: " + src; img.classList.add("photo-pending"); img.src = "achievements/photo-to-add.svg"; };
        img.addEventListener("click", () => openImagePopup(img.src));
        gallery.appendChild(img);
    });
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
}
function closeAchievementGallery() {
    const modal = document.getElementById("achievementModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

/* ================================================================= */
/* === Certificate SECTION LOGIC === */
/* ================================================================= */
/*
This section handles the logic for viewing PDF certificates in a popup.
*/



    // Function to open a certificate image in a popup
    function openCertificate(fileSrc) {
        const image = document.getElementById("certificate-file");
        const openFileLink = document.querySelector(".certificate-open-file");
        const content = document.querySelector(".certificate-popup-content");
        if (/\.pdf$/i.test(fileSrc)) {
            image.style.display = "none";
            image.removeAttribute("src");
            content.classList.add("is-pdf");
            content.style.setProperty("--pdf-page-ratio", certificatePageRatios[fileSrc] || 1.414);
            openFileLink.href = fileSrc;
            openFileLink.style.display = "inline-flex";
            let pdf = document.getElementById("certificate-pdf");
            if (!pdf) {
                pdf = document.createElement("iframe");
                pdf.id = "certificate-pdf";
                pdf.title = "Certificate PDF";
                document.querySelector(".certificate-popup-content").appendChild(pdf);
            }
            pdf.style.display = "block";
            pdf.src = getPdfPreviewUrl(fileSrc);
        } else {
            content.classList.remove("is-pdf");
            content.style.removeProperty("--pdf-page-ratio");
            openFileLink.removeAttribute("href");
            openFileLink.style.display = "none";
            const pdf = document.getElementById("certificate-pdf");
            if (pdf) pdf.remove();
            image.style.display = "block";
            image.src = fileSrc;
        }
        const popup = document.getElementById("certificate-popup");
        popup.dataset.previousOverflow = document.body.style.overflow;
        popup.style.display = "flex";
        document.body.style.overflow = "hidden";
    }

    // Function to close the certificate popup
    function closeCertificatePopup() {
        const popup = document.getElementById("certificate-popup");
        document.querySelector(".certificate-popup-content").classList.remove("is-pdf");
        document.querySelector(".certificate-popup-content").style.removeProperty("--pdf-page-ratio");
        popup.style.display = "none";
        document.getElementById("certificate-file").removeAttribute("src");
        const openFileLink = document.querySelector(".certificate-open-file");
        openFileLink.removeAttribute("href");
        openFileLink.style.display = "none";
        const pdf = document.getElementById("certificate-pdf");
        if (pdf) pdf.remove();
        document.body.style.overflow = popup.dataset.previousOverflow || "";
    }

    document.getElementById("certificate-popup").addEventListener("click", (event) => {
        if (event.target.id === "certificate-popup") closeCertificatePopup();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && document.getElementById("certificate-popup").style.display === "flex") {
            closeCertificatePopup();
        }
    });


/* ================================================================= */
/* === CONTACT SECTION LOGIC === */
/* ================================================================= */
/*
This section contains logic for the contact form, including a visual effect
when contact links are clicked and a "thank you" popup after form submission.
*/

// Function to trigger a visual popup emoji and open a link
function triggerContact(emoji, link) {
    const pop = document.createElement("div");
    pop.className = "popup-emoji";
    pop.innerText = emoji;
    pop.style.left = `${Math.random() * 80 + 10}%`;
    pop.style.top = `60%`;
    document.body.appendChild(pop);
    setTimeout(() => document.body.removeChild(pop), 1500);
    setTimeout(() => {
        window.open(link, "_blank");
    }, 700);
}

// Function to handle the contact form submission
function handleSubmit(e) {
    e.preventDefault();
    const form = document.getElementById("contactForm");
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const message = `Portfolio message for Ganesh\nName: ${data.get("name")}\nEmail: ${data.get("email")}\nMessage: ${data.get("message")}`;
    const whatsappUrl = "https://wa.me/917330767553?text=" + encodeURIComponent(message);
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
}

// Function to close the contact form "thank you" popup
function closePopup() {
    document.getElementById("popupOverlay").style.display = "none";
}


/* ================================================================= */
/* === BACK TO TOP & FOOTER LOGIC === */
/* ================================================================= */
/*
This section manages the "back to top" button functionality and general footer logic.
*/

// Show the scroll button after scrolling down 200px
window.addEventListener("scroll", function () {
    const btn = document.getElementById("scrollTopBtn");
    if (window.scrollY > 200) {
        btn.style.display = "flex";
    } else {
        btn.style.display = "none";
    }
});

// Scroll smoothly to the top when clicked
document.getElementById("scrollTopBtn")?.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// Function to scroll to the top of the page
function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}