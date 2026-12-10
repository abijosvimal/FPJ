/* ==========================================================================
   AI Simulated Patient for Social Work Training — Keynote Navigation & Widgets
   ========================================================================== */

(function () {
  "use strict";

  const slides = Array.from(document.querySelectorAll(".slide"));
  const totalSlides = slides.length;
  let currentSlide = 0;
  let workflowAutoTimer = null;

  // --------------------------------------------------------------------------
  // Keynote Slide Navigation & HUD State
  // --------------------------------------------------------------------------
  const hudTop = document.getElementById("hudTop");
  const hudBottomNav = document.getElementById("hudBottomNav");
  const themeDock = document.getElementById("themeDock");
  const slideCounterBtn = document.getElementById("slideCounterBtn");
  const prevSlideBtn = document.getElementById("prevSlideBtn");
  const nextSlideBtn = document.getElementById("nextSlideBtn");
  const progressFill = document.getElementById("progressFill");
  const crumbs = Array.from(document.querySelectorAll(".crumb-btn"));
  const overviewModal = document.getElementById("overviewModal");

  function buildIndexOverlay() {
    const grid = document.getElementById("overviewGrid");
    grid.innerHTML = "";
    slides.forEach((s, idx) => {
      const btn = document.createElement("button");
      btn.className = "index-item" + (idx === currentSlide ? " active" : "");
      btn.innerHTML = `
        <div style="font-family:var(--font-mono); font-size:11px; color:var(--clay); font-weight:700; margin-bottom:4px;">CHAPTER ${String(idx + 1).padStart(2, "0")}</div>
        <div style="font-family:var(--font-display); font-size:17px; font-weight:700; color:var(--ink);">${s.dataset.title || "Slide"}</div>
      `;
      btn.addEventListener("click", () => {
        goToSlide(idx);
        overviewModal.classList.remove("open");
      });
      grid.appendChild(btn);
    });
  }

  function updateChrome() {
    const onCover = currentSlide === 0;
    hudTop.classList.toggle("on-cover", onCover);
    hudBottomNav.classList.toggle("on-cover-nav", onCover);
    themeDock?.classList.toggle("on-cover-nav", onCover);

    slideCounterBtn.textContent = `${String(currentSlide + 1).padStart(2, "0")} / ${totalSlides}`;
    progressFill.style.width = `${((currentSlide + 1) / totalSlides) * 100}%`;
    prevSlideBtn.disabled = currentSlide === 0;
    nextSlideBtn.disabled = currentSlide === totalSlides - 1;

    const activeSection = slides[currentSlide].dataset.section;
    crumbs.forEach((c) => {
      const targetSlide = slides[Number(c.dataset.sectionSlide)];
      c.classList.toggle("active", targetSlide && targetSlide.dataset.section === activeSection);
    });

    document.querySelectorAll(".index-item").forEach((item, idx) => {
      item.classList.toggle("active", idx === currentSlide);
    });
  }

  function goToSlide(index) {
    if (index < 0 || index >= totalSlides) return;
    slides.forEach((s) => s.classList.remove("active"));
    slides[index].classList.add("active");
    slides[index].scrollTop = 0;
    currentSlide = index;
    updateChrome();
  }

  prevSlideBtn.addEventListener("click", () => goToSlide(currentSlide - 1));
  nextSlideBtn.addEventListener("click", () => goToSlide(currentSlide + 1));

  crumbs.forEach((btn) => {
    btn.addEventListener("click", () => goToSlide(Number(btn.dataset.sectionSlide)));
  });

  document.querySelectorAll("[data-jump]").forEach((btn) => {
    btn.addEventListener("click", () => goToSlide(Number(btn.dataset.jump)));
  });

  // Index & Fullscreen
  function toggleIndex() {
    buildIndexOverlay();
    overviewModal.classList.toggle("open");
  }
  document.getElementById("openIndexBtn").addEventListener("click", toggleIndex);
  slideCounterBtn.addEventListener("click", toggleIndex);
  document.getElementById("closeOverviewBtn").addEventListener("click", () => {
    overviewModal.classList.remove("open");
  });

  document.getElementById("fullscreenBtn").addEventListener("click", () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  });

  // Keyboard & Touch Navigation
  document.addEventListener("keydown", (e) => {
    const tag = (e.target.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea") return;

    if (e.key === "Escape") {
      overviewModal.classList.remove("open");
      return;
    }

    if (overviewModal.classList.contains("open")) return;

    if (e.key === "ArrowRight" || e.key === "PageDown" || e.key === " ") {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key.toLowerCase() === "g") {
      toggleIndex();
    } else if (e.key.toLowerCase() === "f") {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    }
  });

  let touchStartX = 0;
  document.getElementById("slidesContainer").addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  document.getElementById("slidesContainer").addEventListener("touchend", (e) => {
    const diff = e.changedTouches[0].screenX - touchStartX;
    if (Math.abs(diff) > 65) goToSlide(diff < 0 ? currentSlide + 1 : currentSlide - 1);
  }, { passive: true });

  // Slide 2 displays the signed confirmation-letter.jpg directly.

  // --------------------------------------------------------------------------
  // Slide 4: Interactive Venn Diagram
  // --------------------------------------------------------------------------
  const domainInfo = {
    ai: {
      heading: "AI & Data Science",
      text: "Applies large language models, natural language processing, speech recognition and synthesis, and conversational AI to sustain consistent patient dialogue."
    },
    sw: {
      heading: "Psychiatric Social Work",
      text: "Grounds interviews in psychiatric social work training, mental health internship readiness, and faculty-vetted communication rubrics."
    },
    ed: {
      heading: "Healthcare Education",
      text: "Creates a safe, repeatable learning space where students practice difficult intake conversations before interacting with real patients."
    },
    center: {
      heading: "Core Interdisciplinary Intersection",
      text: "Artificial Intelligence and Data Science in healthcare education, built collaboratively between Data Science and Social Work."
    }
  };

  document.querySelectorAll(".venn-node").forEach((node) => {
    const activate = () => {
      document.querySelectorAll(".venn-node").forEach((n) => n.classList.remove("active"));
      node.classList.add("active");
      const d = domainInfo[node.dataset.domain] || domainInfo.center;
      document.getElementById("domainHeading").textContent = d.heading;
      document.getElementById("domainDetailText").textContent = d.text;
    };
    node.addEventListener("click", activate);
    node.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });

  // --------------------------------------------------------------------------
  // Slide 6: Objectives Filter
  // --------------------------------------------------------------------------
  document.querySelectorAll("#objFilterTabs .tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#objFilterTabs .tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const filter = tab.dataset.objFilter;
      document.querySelectorAll("#objectivesGrid .obj-row").forEach((row) => {
        row.style.opacity = filter === "all" || row.dataset.cat === filter ? "1" : "0.28";
      });
    });
  });

  // --------------------------------------------------------------------------
  // Slides 7 & 8: Modules Master-Detail Explorers
  // --------------------------------------------------------------------------
  const modDetails = {
    1: {
      tag: "MODULE 01 • ACCESS",
      title: "User and access management",
      desc: "Separates student and teacher experiences. Students access active cases, practice sessions, and personal debrief history; teachers configure cases, share blind assignments, and monitor cohort readiness."
    },
    2: {
      tag: "MODULE 02 • CASE AUTHORING",
      title: "Case builder",
      desc: "Configures diagnosis, age, gender, backstory, and Mental Status Exam (MSE) findings, while supporting random case generation, blind cases (diagnosis hidden until debrief), and faculty-to-class sharing."
    },
    3: {
      tag: "MODULE 03 • SIMULATION ENGINE",
      title: "Patient simulation engine",
      desc: "Transforms the structured profile into an in-character AI patient that begins guarded and opens up gradually as the student demonstrates empathetic listening and appropriate clinical inquiry."
    },
    4: {
      tag: "MODULE 04 • MULTIMODAL SPEECH",
      title: "Voice interaction",
      desc: "Combines Whisper speech-to-text for spoken student questions with a text-to-speech service whose voice characteristics are matched to the fictional patient's age and gender."
    },
    5: {
      tag: "MODULE 05 • VISUAL AVATAR",
      title: "Avatar",
      desc: "Displays a 2D animated patient avatar synchronized with spoken replies via lip movement and shifting across emotional states (guarded, anxious, calm, trusting) as the interview unfolds."
    },
    6: {
      tag: "MODULE 06 • ENGAGEMENT",
      title: "Gamification",
      desc: "A live rapport meter tracks empathetic communication, awarding points and progression levels as students navigate increasingly nuanced patient interviews."
    },
    7: {
      tag: "MODULE 07 • FEEDBACK",
      title: "Evaluation and debrief",
      desc: "Evaluates the completed transcript against a structured rubric, presenting scores, specific strengths, missed clinical findings, and the full case reveal."
    },
    8: {
      tag: "MODULE 08 • ANALYTICS",
      title: "Session history and teacher dashboard",
      desc: "Saves session transcripts and evaluation scores so students can review growth over time and teachers can track class progress across assigned cases."
    },
    9: {
      tag: "MODULE 09 • GOVERNANCE",
      title: "Safety and moderation",
      desc: "Enforces strict safeguards: prohibits self-harm methods, prevents real diagnosis or medical advice, triggers a break-character rule on boundary violations, and permits only faculty-approved cases."
    },
    10: {
      tag: "MODULE 10 • RESEARCH TRACK",
      title: "Model adaptation experiment",
      desc: "Fine-tunes a small open-source language model using LoRA (PEFT) on 200–300 reviewed dialogues and evaluates whether it can match the main hosted model."
    }
  };

  function wireModuleRail(listId, tagId, titleId, descId) {
    document.querySelectorAll(`#${listId} .rail-item`).forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(`#${listId} .rail-item`).forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const d = modDetails[btn.dataset.mod];
        document.getElementById(tagId).textContent = d.tag;
        document.getElementById(titleId).textContent = d.title;
        document.getElementById(descId).textContent = d.desc;
      });
    });
  }
  wireModuleRail("mod15List", "mod15Tag", "mod15Title", "mod15Desc");
  wireModuleRail("mod610List", "mod610Tag", "mod610Title", "mod610Desc");

  // --------------------------------------------------------------------------
  // Slide 9: Embedded Workflow & System Architecture Model
  // --------------------------------------------------------------------------
  document.querySelectorAll("#slide9ViewTabs .tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#slide9ViewTabs .tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const v = tab.dataset.s9View;
      document.getElementById("s9WorkflowPanel").style.display = v === "workflow" ? "flex" : "none";
      document.getElementById("s9ArchPanel").style.display = v === "architecture" ? "flex" : "none";
    });
  });

  const wfSteps = [
    {
      step: 1,
      actor: "Student or Teacher",
      title: "User logs in as a student or teacher",
      desc: "Role-based login directs students to active practice cases and teachers to case authoring, blind assignments, and cohort tracking.",
      link: "Linked Modules: Module 1 (User & Access Management)"
    },
    {
      step: 2,
      actor: "Student or Teacher",
      title: "Builds a case, rolls a random one, or loads a shared case",
      desc: "Users choose between authoring custom profiles, rolling randomized scenarios, or opening faculty-shared blind assignments.",
      link: "Linked Modules: Module 2 (Case Builder)"
    },
    {
      step: 3,
      actor: "Backend System",
      title: "System creates the patient record and AI instructions",
      desc: "FastAPI assembles the structured ICD-aligned patient profile, hidden symptoms, gradual opening rules, and safety instructions.",
      link: "Linked Modules: Module 3 (Simulation Engine) & Module 9 (Safety)"
    },
    {
      step: 4,
      actor: "Student & AI Patient",
      title: "Student interviews the patient by text or voice",
      desc: "Conducts the conversation via text or Whisper STT voice while the 2D avatar responds with matched TTS voice, affect shifts, and rapport tracking.",
      link: "Linked Modules: Modules 3, 4 (Voice), 5 (Avatar) & 6 (Gamification)"
    },
    {
      step: 5,
      actor: "Student",
      title: "Student ends the interview and adds an impression",
      desc: "Locks the interview transcript and records the student's preliminary clinical/social work impression prior to revealing blind details.",
      link: "Linked Modules: Module 7 (Evaluation Input)"
    },
    {
      step: 6,
      actor: "Evaluation Module",
      title: "Evaluator returns the debrief and reveals the case",
      desc: "Produces rubric scores, specific strengths, missed findings, and uncovers the underlying patient diagnosis and backstory.",
      link: "Linked Modules: Module 7 (Evaluation & Debrief)"
    },
    {
      step: 7,
      actor: "Database & Dashboard",
      title: "Session is saved to the history",
      desc: "Persists transcripts, rapport metrics, and rubric scores in PostgreSQL for student review and teacher dashboard progress tracking.",
      link: "Linked Modules: Module 8 (Session History & Teacher Dashboard)"
    }
  ];

  let currentWfStep = 1;
  function renderWfStep(stepNum) {
    currentWfStep = stepNum;
    const item = wfSteps[stepNum - 1];
    document.querySelectorAll(".wf-node").forEach((el) => {
      const n = Number(el.dataset.wf);
      el.classList.toggle("active", n === stepNum);
      el.classList.toggle("done", n < stepNum);
    });
    document.getElementById("wfStepBadge").textContent = `STEP ${item.step} OF 7 • ACTOR: ${item.actor.toUpperCase()}`;
    document.getElementById("wfStepTitle").textContent = item.title;
    document.getElementById("wfStepDesc").textContent = item.desc;
    document.getElementById("wfModuleLink").textContent = item.link;
  }

  document.querySelectorAll(".wf-node").forEach((btn) => {
    btn.addEventListener("click", () => {
      clearInterval(workflowAutoTimer);
      workflowAutoTimer = null;
      document.getElementById("wfPlayBtn").textContent = "Auto-Step";
      renderWfStep(Number(btn.dataset.wf));
    });
  });
  document.getElementById("wfPrevBtn").addEventListener("click", () => renderWfStep(currentWfStep > 1 ? currentWfStep - 1 : 7));
  document.getElementById("wfNextBtn").addEventListener("click", () => renderWfStep(currentWfStep < 7 ? currentWfStep + 1 : 1));
  document.getElementById("wfPlayBtn").addEventListener("click", (e) => {
    if (workflowAutoTimer) {
      clearInterval(workflowAutoTimer);
      workflowAutoTimer = null;
      e.target.textContent = "Auto-Step";
    } else {
      e.target.textContent = "Pause";
      workflowAutoTimer = setInterval(() => renderWfStep(currentWfStep < 7 ? currentWfStep + 1 : 1), 2200);
    }
  });

  const archDetails = {
    kb: "<strong>01 Knowledge &amp; Case Layer:</strong> Stores 8–15 ICD-10-CM / WHO ICD-11 aligned conditions and 8–15 fictional cases. Faculty sign off on every record; teachers can share random or blind cases.",
    engine: "<strong>02 Dual AI Simulation Engine:</strong> Prompt-engineered main hosted LLM drives production interviews, while a small open-source model fine-tuned via LoRA (200–300 dialogues, 80/10/10 split) runs in parallel for research comparison.",
    voice: "<strong>03 Multimodal Interface &amp; Gamification:</strong> Supports text plus Whisper STT and patient-matched TTS voice, a 2D emotional avatar with lip sync, and live rapport meter, points, and levels.",
    eval: "<strong>04 Evaluation &amp; Teacher Dashboard:</strong> Generates rubric scores, strengths, missed findings, and blind case reveals, saving transcripts and scores to PostgreSQL."
  };

  function selectArchBlock(key) {
    document.querySelectorAll(".arch-block").forEach((b) => b.classList.toggle("active", b.dataset.arch === key));
    document.getElementById("archDetailStrip").innerHTML = archDetails[key] || archDetails.kb;
  }
  document.querySelectorAll(".arch-block").forEach((b) => {
    b.addEventListener("click", () => selectArchBlock(b.dataset.arch));
  });
  selectArchBlock("kb");

  // --------------------------------------------------------------------------
  // Slide 10: Knowledge Base Schema Table
  // --------------------------------------------------------------------------
  const kbSamples = {
    dep: {
      icd: "ICD-10-CM: F32.1 / WHO ICD-11: 6A70 (Illustrative)",
      symptoms: "Low mood, persistent fatigue, sleep disturbance, loss of academic interest",
      conversation: "Short, guarded answers initially; sighs when discussing morning routine",
      age: "Young adult (22) highlights peer isolation and hostel withdrawal",
      hides: "Conceals fear of family disappointment until student builds steady rapport",
      risk: "Check hopelessness gently; strict block on any self-harm methodology"
    },
    anx: {
      icd: "ICD-10-CM: F41.1 / WHO ICD-11: 6B00 (Illustrative)",
      symptoms: "Excessive worry, muscle tension, restlessness, racing thoughts at night",
      conversation: "Speaks rapidly, seeks reassurance, reports dread over daily responsibilities",
      age: "Adult (34) emphasizes workplace deadlines and caregiver exhaustion",
      hides: "Minimizes panic episodes out of fear of appearing incapable",
      risk: "Monitor acute distress spikes; break-character rule blocks real diagnosis"
    },
    adj: {
      icd: "ICD-10-CM: F43.2 / WHO ICD-11: 6B43 (Illustrative)",
      symptoms: "Emotional overwhelm after major transition, tearfulness, poor focus",
      conversation: "Alternates between withdrawal and irritability; opens up to reflection",
      age: "College newcomer emphasizes relocation stress and financial strain",
      hides: "Avoids admitting isolation from campus peer supports",
      risk: "Assess protective supports; flag concerns for faculty debrief"
    }
  };

  function renderKbTable(key) {
    const s = kbSamples[key];
    document.getElementById("kbRecordTable").innerHTML = `
      <tbody>
        <tr><th>ICD Code</th><td>${s.icd}</td></tr>
        <tr><th>Symptoms</th><td>${s.symptoms}</td></tr>
        <tr><th>Conversational Cues</th><td>${s.conversation}</td></tr>
        <tr><th>Age Differences</th><td>${s.age}</td></tr>
        <tr><th>What Patient Hides</th><td>${s.hides}</td></tr>
        <tr><th style="color:var(--clay);">Risk Flags</th><td style="color:var(--clay);">${s.risk}</td></tr>
      </tbody>
    `;
  }
  document.querySelectorAll("#kbSampleTabs .tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#kbSampleTabs .tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      renderKbTable(tab.dataset.kb);
    });
  });
  renderKbTable("dep");

  // --------------------------------------------------------------------------
  // Slide 11: Development Environment Switcher
  // --------------------------------------------------------------------------
  document.querySelectorAll("#stackPhaseTabs .tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll("#stackPhaseTabs .tab-btn").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      const isTarget = tab.dataset.stack === "target";
      document.getElementById("stackAppCell").textContent = isTarget ? "FastAPI, React" : "Streamlit (prototype)";
      document.getElementById("stackDbCell").textContent = isTarget ? "PostgreSQL" : "SQLite (prototype)";
      document.getElementById("stackNoteStrip").innerHTML = isTarget
        ? "<strong>Target Environment:</strong> React frontend deployed on Vercel communicates with the FastAPI backend on Render, persisted in PostgreSQL."
        : "<strong>Rapid Prototype Phase:</strong> Streamlit + SQLite enables quick Month-1 prompt testing, character verification, and early safety checks.";
    });
  });

  // --------------------------------------------------------------------------
  // Slide 1 Palette Themes
  // --------------------------------------------------------------------------
  const themeNames = {
    mosaic: "Forest Mosaic",
    emerald: "Botanical Mint",
    "teal-gold": "Teal & Gold",
    terracotta: "Sage & Clay"
  };

  function applyTheme(themeKey) {
    const validKey = themeNames[themeKey] ? themeKey : "mosaic";
    document.documentElement.setAttribute("data-theme", validKey);
    const labelEl = document.getElementById("themeLabel");
    if (labelEl) labelEl.textContent = themeNames[validKey];
    document.querySelectorAll(".theme-swatch").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.theme === validKey);
    });
    try {
      localStorage.setItem("ppt-slide-theme", validKey);
    } catch (_) {}
  }

  document.querySelectorAll(".theme-swatch").forEach((btn) => {
    btn.addEventListener("click", () => applyTheme(btn.dataset.theme));
  });

  let savedTheme = "mosaic";
  try {
    savedTheme = localStorage.getItem("ppt-slide-theme") || "mosaic";
  } catch (_) {}
  applyTheme(savedTheme);

  // Initialize
  updateChrome();
})();
