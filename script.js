document.addEventListener("DOMContentLoaded", () => {
  // --- 1. Hero Role Rotator ---
  const roleEl = document.getElementById("role-rotator");
  if (roleEl) {
    const roles = [
      "Systems Programmer",
      "Network & Protocol Builder",
      "Formula Student Engineer",
      "Open-Source Contributor"
    ];
    let roleIdx = 0;

    setInterval(() => {
      roleEl.style.opacity = "0";
      setTimeout(() => {
        roleIdx = (roleIdx + 1) % roles.length;
        roleEl.textContent = roles[roleIdx];
        roleEl.style.opacity = "1";
      }, 220);
    }, 3000);
    roleEl.style.transition = "opacity 0.22s ease";
  }

  // --- 2. Cursor Spotlight Effect on Bento Cards ---
  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      card.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  });

  // --- 3. Scroll Progress & Active Navbar Highlight ---
  const progressBar = document.getElementById("scroll-progress");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("section[id]");

  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${(scrollTop / docHeight) * 100}%`;
    }

    let currentId = "";
    sections.forEach((sec) => {
      if (scrollTop >= sec.offsetTop - 160) {
        currentId = sec.id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${currentId}`);
    });
  });

  // --- 4. Scroll-Reveal Animations ---
  const revealElements = document.querySelectorAll(".reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.08 }
  );
  revealElements.forEach((el) => observer.observe(el));

  // --- 5. Project & Skill Category Filtering ---
  const filterBtns = document.querySelectorAll(".filter-btn");
  const projectCards = document.querySelectorAll(".surface-card[data-category]");
  const skillBadges = document.querySelectorAll("[data-skill]");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selected = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        card.classList.toggle("is-hidden", selected !== "all" && !categories.includes(selected));
      });

      skillBadges.forEach((badge) => {
        badge.classList.toggle("skill-highlight", selected !== "all" && badge.dataset.skill === selected);
      });
    });
  });

  // --- 6. One-Click Copy Email + Toast Notification ---
  const copyEmailBtn = document.getElementById("copy-email-btn");
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2400);
  }

  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email;
    if (!email) return;

    try {
      await navigator.clipboard.writeText(email);
      const originalText = copyEmailBtn.textContent;
      copyEmailBtn.textContent = "Copied!";
      showToast(`Copied ${email} to clipboard`);
      setTimeout(() => {
        copyEmailBtn.textContent = originalText;
      }, 2000);
    } catch {
      showToast(`Email: ${email}`);
    }
  });

  // --- 7. Modal Controls & Click-Triggered Project Demos ---
  const triggers = document.querySelectorAll(".demo-trigger");
  const backdrops = document.querySelectorAll(".modal-backdrop");
  const closeButtons = document.querySelectorAll(".modal-close");

  function resetSearchDemo() {
    const outputEl = document.getElementById("demo-search-results");
    if (outputEl) {
      outputEl.innerHTML =
        '<span style="color:#a19bb8;">Click "Search" or pick a sample query above to run TF-IDF ranking.</span>';
    }
  }

  function resetPrivacyDemo() {
    const cleanedEl = document.getElementById("demo-cleaned-url");
    const countEl = document.getElementById("demo-stripped-count");
    const pillsEl = document.getElementById("demo-stripped-pills");

    if (cleanedEl) {
      cleanedEl.textContent = 'Waiting for input — click "Sanitize URL" above.';
    }
    if (countEl) countEl.textContent = "0";
    if (pillsEl) {
      pillsEl.innerHTML =
        '<span style="color:#7e7599;font-size:0.8rem;">No URL sanitized yet.</span>';
    }
  }
  // Demo 3: Website Reliability Monitor Simulator
  function resetMonitorDemo() {
    const out = document.getElementById("demo-monitor-results");
    if (out) {
      out.innerHTML =
        '<span style="color:#a1a1aa;">Click "Run Probe" or pick an endpoint preset above to simulate health checks.</span>';
    }
  }

  function runMonitorDemo() {
    const input = document.getElementById("demo-monitor-input");
    const out = document.getElementById("demo-monitor-results");
    const target = (input?.value || "").trim();

    let parsed;
    try {
      parsed = new URL(target);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") throw new Error();
    } catch {
      out.innerHTML = '<span style="color:#fca5a5;">Invalid URL — include http:// or https://</span>';
      return;
    }

    const lower = target.toLowerCase();
    const isDown = lower.includes("offline") || lower.includes("down") || lower.includes("503");
    const isSlow = !isDown && (lower.includes("slow") || lower.includes("degraded") || lower.includes("checkout"));

    if (isDown) {
      out.innerHTML = `
        <div class="result-item">
          <div class="result-title" style="color:#fca5a5;">[DOWN] ${target}</div>
          <div class="result-snippet">Status: Connection Timeout / 503 Unavailable (0/3 probes succeeded)</div>
          <div class="result-snippet">Avg: — · P95: — (Threshold: 800ms) · Alert: Endpoint unreachable</div>
        </div>
      `;
      return;
    }

    // Deterministic latency samples derived from hostname
    const seed = [...parsed.hostname].reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    const base = isSlow ? 420 : 28 + (seed % 45);
    const samples = isSlow
      ? [base, +(base * 2.15).toFixed(1), +(base * 2.55).toFixed(1)]
      : [base, +(base * 1.18).toFixed(1), +(base * 1.34).toFixed(1)];

    const avg = (samples.reduce((a, b) => a + b, 0) / samples.length).toFixed(2);
    const p95 = Math.max(...samples).toFixed(2);
    const state = isSlow ? "DEGRADED" : "HEALTHY";
    const stateColor = isSlow ? "#fbbf24" : "#a78bfa";
    const sslDays = parsed.protocol === "https:" ? (isSlow ? 14 : 60 + (seed % 60)) : null;

    out.innerHTML = `
      <div class="result-item">
        <div class="result-title" style="color:${stateColor};">[${state}] ${target}</div>
        <div class="result-snippet">HTTP 200 OK · Samples: ${samples.map((s) => s + "ms").join(", ")}</div>
        <div class="result-snippet">Avg: ${avg}ms · P95: ${p95}ms (Threshold: 800ms) · TLS Expiry: ${sslDays !== null ? sslDays + " days" : "N/A (HTTP)"}</div>
      </div>
    `;
  }

  document.getElementById("demo-monitor-btn")?.addEventListener("click", runMonitorDemo);
  document.getElementById("demo-monitor-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runMonitorDemo();
  });
  document.querySelectorAll(".monitor-preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("demo-monitor-input").value = chip.dataset.endpoint;
      runMonitorDemo();
    });
  });
  resetMonitorDemo();

  triggers.forEach((btn) => {
    // Add inside triggers.forEach(...) in script.js:
  if (btn.dataset.modal === "monitor-modal") resetMonitorDemo();
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.modal);
      if (!target) return;

      if (btn.dataset.modal === "search-modal") resetSearchDemo();
      if (btn.dataset.modal === "privacy-modal") resetPrivacyDemo();

      target.classList.add("open");
      target.setAttribute("aria-hidden", "false");
    });
  });

  function closeAllModals() {
    backdrops.forEach((modal) => {
      modal.classList.remove("open");
      modal.setAttribute("aria-hidden", "true");
    });
  }

  closeButtons.forEach((btn) => btn.addEventListener("click", closeAllModals));
  backdrops.forEach((modal) => {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeAllModals();
    });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
  });

  // Demo 1: Mini Search Engine (TF-IDF + Snippet Extraction)
  const CORPUS = {
    "doc1.txt": "Search engines use an inverted index to map words to documents quickly.",
    "doc2.txt": "Java hash maps provide fast lookup times for indexing and caching data.",
    "doc3.txt": "TF-IDF ranks search results by weighing rare words higher than common words.",
    "doc4.txt":
      "Computer networks rely on protocols like TCP and HTTP to transmit packets reliably across routers. DNS translates human-readable domain names into IP addresses before a browser establishes a connection. Latency and packet loss directly affect web application performance and user experience.",
    "doc5.txt":
      "Hash tables achieve constant-time average lookup by mapping keys to bucket indices using a hash function. When two keys hash to the same index, collision resolution strategies like chaining or open addressing keep lookups fast. Inverted indexes use hash maps under the hood to map vocabulary terms to postings lists.",
    "doc6.txt":
      "Digital system design uses hardware description languages like Verilog to model combinational and sequential logic. Flip-flops store state across clock cycles while multiplexers route signals based on control inputs. Synthesis tools compile Verilog modules into gate-level netlists for FPGA deployment."
  };

  const STOPWORDS = new Set([
    "a", "an", "and", "are", "as", "at", "be", "by", "for",
    "from", "has", "he", "in", "is", "it", "its", "of", "on",
    "that", "the", "to", "was", "were", "will", "with", "than"
  ]);

  function tokenize(text) {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, " ")
      .trim()
      .split(/\s+/)
      .filter((w) => w && !STOPWORDS.has(w));
  }

  const invertedIndex = {};
  const totalDocs = Object.keys(CORPUS).length;

  for (const [docName, content] of Object.entries(CORPUS)) {
    for (const token of tokenize(content)) {
      if (!invertedIndex[token]) invertedIndex[token] = {};
      invertedIndex[token][docName] = (invertedIndex[token][docName] || 0) + 1;
    }
  }

  function extractSnippet(content, queryTokens) {
    const sentences = content.split(/(?<=[.!?])\s+/);
    for (const sentence of sentences) {
      const lower = sentence.toLowerCase();
      if (queryTokens.some((t) => lower.includes(t))) {
        return sentence.length > 115 ? sentence.slice(0, 112) + "..." : sentence;
      }
    }
    return sentences[0];
  }

  function runSearchDemo() {
    const queryInput = document.getElementById("demo-search-input");
    const outputEl = document.getElementById("demo-search-results");
    const queryTokens = tokenize(queryInput.value);

    if (queryTokens.length === 0) {
      outputEl.innerHTML =
        '<span style="color:#a19bb8;">Enter at least one non-stopword search term.</span>';
      return;
    }

    const scores = {};
    for (const term of queryTokens) {
      const postings = invertedIndex[term];
      if (!postings) continue;
      const df = Object.keys(postings).length;
      const idf = Math.log(totalDocs / (1 + df)) + 1.0;

      for (const [docName, tf] of Object.entries(postings)) {
        scores[docName] = (scores[docName] || 0) + tf * idf;
      }
    }

    const ranked = Object.entries(scores)
      .map(([docName, score]) => ({
        docName,
        score,
        snippet: extractSnippet(CORPUS[docName], queryTokens)
      }))
      .sort((a, b) => b.score - a.score);

    if (ranked.length === 0) {
      outputEl.innerHTML = '<span style="color:#a19bb8;">No matching documents found.</span>';
      return;
    }

    outputEl.innerHTML = ranked
      .map(
        (res, idx) => `
        <div class="result-item">
          <div class="result-title">${idx + 1}. ${res.docName} (score: ${res.score.toFixed(4)})</div>
          <div class="result-snippet">"${res.snippet}"</div>
        </div>`
      )
      .join("");
  }

  document.getElementById("demo-search-btn")?.addEventListener("click", runSearchDemo);
  document.getElementById("demo-search-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runSearchDemo();
  });
  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("demo-search-input").value = chip.dataset.query;
      runSearchDemo();
    });
  });
  resetSearchDemo();

  // Demo 2: CleanLink Privacy Guard Simulator
  const TRACKING_PARAMS = [
    "utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content",
    "fbclid", "gclid", "msclkid", "mc_eid", "igshid", "ref", "ref_src"
  ];

  function runPrivacyDemo() {
    const urlInput = document.getElementById("demo-url-input");
    const cleanedEl = document.getElementById("demo-cleaned-url");
    const countEl = document.getElementById("demo-stripped-count");
    const pillsEl = document.getElementById("demo-stripped-pills");

    try {
      const parsed = new URL(urlInput.value.trim());
      const stripped = [];

      for (const param of TRACKING_PARAMS) {
        if (parsed.searchParams.has(param)) {
          stripped.push(param);
          parsed.searchParams.delete(param);
        }
      }

      cleanedEl.textContent = parsed.toString();
      countEl.textContent = stripped.length;
      pillsEl.innerHTML =
        stripped.length > 0
          ? stripped.map((p) => `<span class="tracker-pill">${p}</span>`).join("")
          : '<span style="color:#7e7599;font-size:0.8rem;">No tracking parameters detected.</span>';
    } catch {
      cleanedEl.textContent = "Invalid URL — include https://";
      countEl.textContent = "0";
      pillsEl.innerHTML = "";
    }
  }

  document.getElementById("demo-clean-btn")?.addEventListener("click", runPrivacyDemo);
  document.getElementById("demo-url-input")?.addEventListener("keydown", (e) => {
    if (e.key === "Enter") runPrivacyDemo();
  });
  document.querySelectorAll(".url-preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.getElementById("demo-url-input").value = chip.dataset.url;
      runPrivacyDemo();
    });
  });
  resetPrivacyDemo();
});