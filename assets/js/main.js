document.addEventListener("DOMContentLoaded", () => {
  const moleculeHeros = document.querySelectorAll(
    ".login-hero, .dashboard-hero, .profile-hero",
  );

  moleculeHeros.forEach((hero) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.className = "hero-molecule-canvas";
    canvas.setAttribute("aria-hidden", "true");
    hero.insertBefore(canvas, hero.firstChild);

    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationFrame = 0;
    let lastFrame = 0;

    function resizeCanvas() {
      const bounds = hero.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

      const targetCount = width < 420 ? 18 : width < 900 ? 28 : 38;
      particles = Array.from({ length: targetCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.26,
        vy: (Math.random() - 0.5) * 0.26,
        radius: 1.1 + Math.random() * 1.2,
      }));
    }

    function draw(timestamp) {
      if (timestamp - lastFrame < 33) {
        animationFrame = window.requestAnimationFrame(draw);
        return;
      }
      lastFrame = timestamp;
      context.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const particle = particles[i];
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < -10) particle.x = width + 10;
        if (particle.x > width + 10) particle.x = -10;
        if (particle.y < -10) particle.y = height + 10;
        if (particle.y > height + 10) particle.y = -10;

        for (let j = i + 1; j < particles.length; j += 1) {
          const other = particles[j];
          const dx = particle.x - other.x;
          const dy = particle.y - other.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 92) {
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);
            context.strokeStyle = `rgba(218, 237, 246, ${(1 - distance / 92) * 0.26})`;
            context.lineWidth = 0.7;
            context.stroke();
          }
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgb(255, 255, 255)";
        context.fill();
      }

      animationFrame = window.requestAnimationFrame(draw);
    }

    resizeCanvas();
    animationFrame = window.requestAnimationFrame(draw);

    if ("ResizeObserver" in window) {
      const resizeObserver = new ResizeObserver(resizeCanvas);
      resizeObserver.observe(hero);
    } else {
      window.addEventListener("resize", resizeCanvas);
    }

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        window.cancelAnimationFrame(animationFrame);
      } else {
        lastFrame = 0;
        animationFrame = window.requestAnimationFrame(draw);
      }
    });
  });

  if (window.Fancybox) {
    window.Fancybox.bind(".media-grid [data-fancybox]", {});
  }

  document.querySelectorAll("a.back-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      if (
        typeof window.history.back === "function" &&
        window.history.length > 1
      ) {
        try {
          window.history.back();
        } catch (_error) {
          window.location.assign(link.href);
        }
      } else {
        window.location.assign(link.href);
      }
    });
  });

  if (window.location.hash === "#support") {
    const supportModal = document.getElementById("support");
    if (supportModal && window.bootstrap) {
      window.bootstrap.Modal.getOrCreateInstance(supportModal).show();
    }
  }

  const tabButtons = Array.from(document.querySelectorAll("[data-role-tab]"));
  const tabPanels = Array.from(document.querySelectorAll(".tab-pane"));

  function showRoleTab(targetSelector) {
    const target = document.querySelector(targetSelector);
    if (!target) return;

    tabPanels.forEach((panel) => {
      const isActive = panel === target;
      panel.classList.toggle("active", isActive);
      panel.classList.toggle("show", isActive);
    });

    tabButtons.forEach((button) => {
      const isActive = button.dataset.roleTab === targetSelector;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-selected", String(isActive));
    });
  }

  tabButtons.forEach((button) => {
    button.addEventListener("click", () => showRoleTab(button.dataset.roleTab));
  });

  document.querySelectorAll(".password-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const field = button.parentElement.querySelector("input");
      if (!field) return;

      const showPassword = field.type === "password";
      field.type = showPassword ? "text" : "password";
      button.setAttribute(
        "aria-label",
        showPassword ? "Hide password" : "Show password",
      );
      button.querySelector("i")?.classList.toggle("bi-eye", showPassword);
      button
        .querySelector("i")
        ?.classList.toggle("bi-eye-slash", !showPassword);
    });
  });

  const filters = new Map();

  function updateCards(listId) {
    const list = document.getElementById(listId);
    if (!list) return;

    const queryInput = document.querySelector(`[data-search="${listId}"]`);
    const query = queryInput ? queryInput.value.trim().toLowerCase() : "";
    const statusFilter = filters.get(listId) || "all";
    const selectFilters = Array.from(
      document.querySelectorAll(`[data-select-filter="${listId}"]`),
    );
    let visibleCount = 0;

    list.querySelectorAll(".searchable-card").forEach((card) => {
      const searchableText = (
        card.dataset.searchText || card.textContent
      ).toLowerCase();
      const matchesQuery = searchableText.includes(query);
      const matchesStatus =
        statusFilter === "all" || card.dataset.status === statusFilter;
      const matchesSelects = selectFilters.every((select) => {
        const selectedValue = select.value;
        if (selectedValue === "all") return true;

        const attribute = card.dataset[select.dataset.filterAttribute];
        return attribute ? attribute.split(" ").includes(selectedValue) : false;
      });
      const isVisible = matchesQuery && matchesStatus && matchesSelects;
      card.classList.toggle("d-none", !isVisible);
      if (isVisible) visibleCount += 1;
    });

    const emptyState = document.querySelector(`[data-empty-for="${listId}"]`);
    if (emptyState) emptyState.classList.toggle("d-none", visibleCount !== 0);
  }

  document.querySelectorAll("[data-search]").forEach((input) => {
    input.addEventListener("input", () => updateCards(input.dataset.search));
  });

  document.querySelectorAll("[data-filter-group]").forEach((group) => {
    const listId = group.dataset.filterGroup;
    group.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        filters.set(listId, button.dataset.filter);
        group.querySelectorAll("[data-filter]").forEach((item) => {
          const isActive = item === button;
          item.classList.toggle("active", isActive);
          item.setAttribute("aria-pressed", String(isActive));
        });
        updateCards(listId);
      });
    });
  });

  document.querySelectorAll("[data-select-filter]").forEach((select) => {
    select.addEventListener("change", () =>
      updateCards(select.dataset.selectFilter),
    );
  });

  document.querySelectorAll("[data-mark-read]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".notification-unread").forEach((card) => {
        card.classList.remove("notification-unread");
      });
      document.querySelectorAll(".notification-dot").forEach((dot) => {
        dot.classList.add("d-none");
      });
      const count = document.querySelector("[data-new-count]");
      const desktopCount = document.querySelector(
        "[data-desktop-notification-count]",
      );
      if (count) count.classList.add("d-none");
      if (desktopCount) desktopCount.classList.add("d-none");
      button.textContent = "All read";
      button.disabled = true;
    });
  });

  document
    .querySelectorAll("[data-notification-preference]")
    .forEach((input) => {
      input.addEventListener("change", () => {
        const feedback = document.querySelector("[data-preference-feedback]");
        if (feedback) {
          feedback.textContent = `Notifications ${input.checked ? "enabled" : "disabled"} for this page.`;
        }
      });
    });

  document.querySelectorAll("[data-profile-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const feedback = form.querySelector("[data-profile-form-feedback]");
      feedback.textContent =
        "Password changes cannot be saved because this demo has no account service.";
    });
  });

  document.querySelectorAll("[data-support-submit]").forEach((button) => {
    button.addEventListener("click", () => {
      const feedback = document.querySelector("[data-support-feedback]");
      if (feedback) feedback.textContent = "Support request sent successfully.";
    });
  });

  document.querySelectorAll("[data-password-page-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const newPassword = form.querySelector("#newPasswordPage");
      const confirmPassword = form.querySelector("#confirmPassword");
      const feedback = form.querySelector("[data-password-page-feedback]");
      if (newPassword.value !== confirmPassword.value) {
        feedback.textContent = "New password and confirmation do not match.";
        return;
      }
      feedback.textContent = "Password updated successfully.";
    });
  });

  document.querySelectorAll("[data-otp]").forEach((input, index, inputs) => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/\D/g, "").slice(-1);
      if (input.value && index < inputs.length - 1) inputs[index + 1].focus();
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Backspace" && !input.value && index > 0)
        inputs[index - 1].focus();
    });
  });

  document.querySelectorAll("[data-status-form]").forEach((form) => {
    const resolvedModal = document.getElementById("resolvedApprovalModal");
    const resolvedModalInstance =
      resolvedModal && window.bootstrap
        ? window.bootstrap.Modal.getOrCreateInstance(resolvedModal, {
            backdrop: "static",
          })
        : null;
    const resolvedChoice = form.querySelector(
      'input[name="problemStatus"][value="Resolved"]',
    );

    if (resolvedChoice) {
      resolvedChoice.addEventListener("change", () => {
        if (resolvedChoice.checked && resolvedModalInstance)
          resolvedModalInstance.show();
      });
    }

    document.querySelectorAll("[data-resolved-cancel]").forEach((button) => {
      button.addEventListener("click", () => {
        if (resolvedChoice) resolvedChoice.checked = false;
        const pendingChoice = form.querySelector(
          'input[name="problemStatus"][value="Pending"]',
        );
        if (pendingChoice) pendingChoice.checked = true;
        resolvedModalInstance?.hide();
      });
    });

    document.querySelectorAll("[data-resolved-approve]").forEach((button) => {
      button.addEventListener("click", () => {
        if (resolvedChoice) resolvedChoice.checked = true;
        resolvedModalInstance?.hide();
        form.requestSubmit();
      });
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const selectedStatus = form.querySelector(
        'input[name="problemStatus"]:checked',
      );
      const feedback = form.querySelector("[data-status-feedback]");
      if (!selectedStatus) {
        feedback.textContent = "Select a status before updating.";
        return;
      }

      const statusBadge = document.querySelector("[data-current-status]");
      const statusClasses = [
        "status-pending",
        "status-progress",
        "status-resolved",
        "status-rejected",
      ];
      const statusClassByLabel = {
        Pending: "status-pending",
        "In Progress": "status-progress",
        Resolved: "status-resolved",
        Rejected: "status-rejected",
      };
      statusBadge.classList.remove(...statusClasses);
      statusBadge.classList.add(statusClassByLabel[selectedStatus.value]);
      statusBadge.textContent = selectedStatus.value;

      const historyItem = document.createElement("li");
      const historyTitle = document.createElement("strong");
      const historyDate = document.createElement("span");
      const remarks = form.querySelector("#statusNote").value.trim();
      historyTitle.textContent = `Status updated (${selectedStatus.value})`;
      historyDate.textContent =
        remarks ||
        "Updated in this browser session; server storage is not configured.";
      historyItem.append(historyTitle, historyDate);
      document.querySelector("[data-history]").prepend(historyItem);
      feedback.textContent =
        "Status updated for this browser session. Server storage is not configured.";
    });
  });

  document.querySelectorAll("[data-local-form]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const feedback = form.querySelector("[data-form-feedback]");
      feedback.textContent =
        "This demo does not send login details. Connect a backend service to enable requests.";
    });
  });

  const problemDetails = {
    "water-pipeline": {
      id: "#PRB-2048",
      date: "21 Dec 2026 · 10:42 AM",
      location: "Rampur Gram Panchayat",
      title: "Main Water Pipeline Leakage near Primary School",
      reporter: "Ramesh Verma",
      phone: "+919823456781",
      status: "Pending",
      description:
        "The 4-inch main drinking water supply pipeline burst near the Rampur Primary School gate yesterday morning. Continuous water leakage has flooded the approach lane and disrupted morning supply to 45 households in Ward 3.",
      supervisor: "Arvind Kumar",
    },
    "road-potholes": {
      id: "#PRB-2047",
      date: "20 Dec 2026 · 09:18 AM",
      location: "Shivnagar Gram Panchayat",
      title: "Link Road Pothole Repair & Culvert Cleaning",
      reporter: "Suresh Yadav",
      phone: "+919712344510",
      status: "In Progress",
      description:
        "Deep potholes on the 800m link road are affecting school buses and tractor movement. The road becomes difficult to use during rain.",
      supervisor: "Priya Sharma",
    },
    "solar-light": {
      id: "#PRB-2038",
      date: "16 Dec 2026 · 03:35 PM",
      location: "Kishanpur Gram Panchayat",
      title: "Solar Street Light Repair at Panchayat Bhawan",
      reporter: "Anita Devi",
      phone: "+919854321098",
      status: "Resolved",
      description:
        "The solar street light stopped working after its battery and LED panel failed. The battery and LED panel have now been replaced.",
      supervisor: "Arvind Kumar",
    },
    "drain-cleaning": {
      id: "#PRB-2032",
      date: "14 Dec 2026 · 11:05 AM",
      location: "Devnagar Gram Panchayat",
      title: "Drain Cleaning near Community Centre",
      reporter: "Sunita Devi",
      phone: "+919623188776",
      status: "Rejected",
      description:
        "A drain blockage was reported near the community centre. The supervisor inspected the area and found that the drain had already been cleared during routine maintenance.",
      supervisor: "Manoj Tiwari",
    },
  };
  const requestedProblem = new URLSearchParams(window.location.search).get(
    "problem",
  );
  const problem = problemDetails[requestedProblem];
  if (problem) {
    const fields = {
      "[data-problem-id]": problem.id,
      "[data-problem-date]": problem.date,
      "[data-problem-location]": problem.location,
      "[data-problem-title]": problem.title,
      "[data-problem-description]": problem.description,
    };
    Object.entries(fields).forEach(([selector, value]) => {
      const field = document.querySelector(selector);
      if (field) field.textContent = value;
    });
    document.querySelectorAll("[data-problem-reporter]").forEach((field) => {
      field.textContent = problem.reporter;
    });
    const phoneLink = document.querySelector("[data-problem-phone]");
    const phoneDisplay = document.querySelector("[data-problem-phone-display]");
    const statusBadge = document.querySelector("[data-current-status]");
    const historyTitle = document.querySelector("[data-history-title]");
    const historyReporter = document.querySelector("[data-history-reporter]");
    const statusClasses = {
      Pending: "status-pending",
      "In Progress": "status-progress",
      Resolved: "status-resolved",
      Rejected: "status-rejected",
    };
    if (phoneLink) phoneLink.href = "tel:1234567890";
    if (phoneDisplay)
      phoneDisplay.textContent = formatIndianMobileNumber(
        problem.phone,
      ).replace("+91 ", "");
    if (statusBadge) {
      statusBadge.classList.remove(...Object.values(statusClasses));
      statusBadge.classList.add(statusClasses[problem.status]);
      statusBadge.textContent = problem.status;
    }
    const selectedStatus = document.querySelector(
      `input[name="problemStatus"][value="${problem.status}"]`,
    );
    if (selectedStatus) selectedStatus.checked = true;
    if (historyTitle)
      historyTitle.textContent = `Problem Reported (${problem.status})`;
    if (historyReporter)
      historyReporter.textContent = `By ${problem.reporter} (for ${problem.reporter}) · ${problem.date}`;
    const assignedSupervisor = document.querySelector(
      "[data-assigned-supervisor]",
    );
    if (assignedSupervisor) assignedSupervisor.textContent = problem.supervisor;
  }

  const supervisorDetails = {
    "arvind-kumar": {
      name: "Arvind Kumar",
      id: "SUP-104",
      phone: "+919876543210",
      initials: "AK",
      reported: "46",
      resolved: "34",
      open: "12",
    },
    "priya-sharma": {
      name: "Priya Sharma",
      id: "SUP-102",
      phone: "+919811254321",
      initials: "PS",
      reported: "31",
      resolved: "29",
      open: "2",
    },
    "manoj-tiwari": {
      name: "Manoj Tiwari",
      id: "SUP-103",
      phone: "+919755411223",
      initials: "MT",
      reported: "27",
      resolved: "18",
      open: "9",
    },
    "sunita-devi": {
      name: "Sunita Devi",
      id: "SUP-105",
      phone: "+919623188776",
      initials: "SD",
      reported: "14",
      resolved: "11",
      open: "3",
    },
  };
  function formatIndianMobileNumber(phone) {
    return phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");
  }
  const requestedSupervisor = new URLSearchParams(window.location.search).get(
    "supervisor",
  );
  const supervisor = supervisorDetails[requestedSupervisor];
  if (supervisor) {
    const name = document.querySelector("[data-supervisor-name]");
    const id = document.querySelector("[data-supervisor-id]");
    const phoneLink = document.querySelector("[data-supervisor-phone]");
    const callLink = document.querySelector("[data-supervisor-call]");
    const avatar = document.querySelector(".supervisor-profile .large-avatar");
    if (name) name.textContent = supervisor.name;
    if (id) id.textContent = supervisor.id;
    if (avatar) {
      const image = avatar.querySelector("img");
      if (image) {
        const supervisorImages = {
          "arvind-kumar": "supervisor-arvind.jpg",
          "priya-sharma": "supervisor-priya.jpg",
          "manoj-tiwari": "supervisor-manoj.jpg",
          "sunita-devi": "supervisor-sunita.jpg",
        };
        image.src = `assets/media/avatars/${supervisorImages[requestedSupervisor] || "supervisor-arvind.jpg"}`;
        image.alt = supervisor.name;
      }
    }
    if (phoneLink) {
      phoneLink.textContent = formatIndianMobileNumber(supervisor.phone);
      phoneLink.href = "tel:1234567890";
    }
    if (callLink) callLink.href = "tel:1234567890";
    Object.entries(supervisor).forEach(([key, value]) => {
      const stat = document.querySelector(`[data-supervisor-stat="${key}"]`);
      if (stat) stat.textContent = value;
    });
  }

  const gramPanchayatDetails = {
    rampur: {
      name: "Rampur GP",
      block: "Sadar",
      code: "GP-014",
      total: "42",
      resolved: "28",
      active: "5",
      pending: "9",
      supervisor: "Arvind Kumar",
      phone: "+919876543210",
      supervisorSlug: "arvind-kumar",
    },
    "sitaram-pur": {
      name: "Sitaram Pur GP",
      block: "Sadar",
      code: "GP-016",
      total: "35",
      resolved: "24",
      active: "4",
      pending: "7",
      supervisor: "Priya Sharma",
      phone: "+919811254321",
      supervisorSlug: "priya-sharma",
    },
    kishanpur: {
      name: "Kishanpur GP",
      block: "Rampur",
      code: "GP-015",
      total: "29",
      resolved: "21",
      active: "3",
      pending: "5",
      supervisor: "Arvind Kumar",
      phone: "+919876543210",
      supervisorSlug: "arvind-kumar",
    },
    devnagar: {
      name: "Devnagar GP",
      block: "Mohanpur",
      code: "GP-017",
      total: "27",
      resolved: "18",
      active: "3",
      pending: "6",
      supervisor: "Manoj Tiwari",
      phone: "+919755411223",
      supervisorSlug: "manoj-tiwari",
    },
    chandpur: {
      name: "Chandpur GP",
      block: "Sadar",
      code: "GP-018",
      total: "31",
      resolved: "20",
      active: "3",
      pending: "8",
      supervisor: "Sunita Devi",
      phone: "+919623188776",
      supervisorSlug: "sunita-devi",
    },
    nawabganj: {
      name: "Nawabganj GP",
      block: "Mohanpur",
      code: "GP-019",
      total: "24",
      resolved: "16",
      active: "3",
      pending: "5",
      supervisor: "Manoj Tiwari",
      phone: "+919755411223",
      supervisorSlug: "manoj-tiwari",
    },
    bhimpur: {
      name: "Bhimpur GP",
      block: "Rampur",
      code: "GP-020",
      total: "34",
      resolved: "22",
      active: "4",
      pending: "8",
      supervisor: "Arvind Kumar",
      phone: "+919876543210",
      supervisorSlug: "arvind-kumar",
    },
    lakshmipur: {
      name: "Lakshmipur GP",
      block: "Sadar",
      code: "GP-021",
      total: "38",
      resolved: "27",
      active: "4",
      pending: "7",
      supervisor: "Priya Sharma",
      phone: "+919811254321",
      supervisorSlug: "priya-sharma",
    },
    basantpur: {
      name: "Basantpur GP",
      block: "Mohanpur",
      code: "GP-022",
      total: "26",
      resolved: "17",
      active: "3",
      pending: "6",
      supervisor: "Manoj Tiwari",
      phone: "+919755411223",
      supervisorSlug: "manoj-tiwari",
    },
    ratanpur: {
      name: "Ratanpur GP",
      block: "Sadar",
      code: "GP-023",
      total: "21",
      resolved: "13",
      active: "2",
      pending: "6",
      supervisor: "Sunita Devi",
      phone: "+919623188776",
      supervisorSlug: "sunita-devi",
    },
    haripur: {
      name: "Haripur GP",
      block: "Rampur",
      code: "GP-024",
      total: "29",
      resolved: "20",
      active: "3",
      pending: "6",
      supervisor: "Arvind Kumar",
      phone: "+919876543210",
      supervisorSlug: "arvind-kumar",
    },
    narayanpur: {
      name: "Narayanpur GP",
      block: "Sadar",
      code: "GP-025",
      total: "19",
      resolved: "12",
      active: "2",
      pending: "5",
      supervisor: "Priya Sharma",
      phone: "+919811254321",
      supervisorSlug: "priya-sharma",
    },
  };
  const requestedGp = new URLSearchParams(window.location.search).get("gp");
  const gp = gramPanchayatDetails[requestedGp];
  if (gp) {
    const fields = {
      "[data-gp-name]": gp.name,
      "[data-gp-block]": gp.block,
      "[data-gp-code]": gp.code,
      "[data-gp-total]": gp.total,
      "[data-gp-resolved]": gp.resolved,
      "[data-gp-active]": gp.active,
      "[data-gp-pending]": gp.pending,
      "[data-gp-supervisor]": gp.supervisor,
    };
    Object.entries(fields).forEach(([selector, value]) => {
      const field = document.querySelector(selector);
      if (field) field.textContent = value;
    });
    const phoneLink = document.querySelector("[data-gp-phone]");
    const supervisorLink = document.querySelector("[data-gp-supervisor-link]");
    const supervisorAvatar = document.querySelector(
      ".assigned-profile .person-avatar",
    );
    const problemsHeading = document.querySelector(
      "[data-gp-problems-heading]",
    );
    if (supervisorAvatar) {
      const image = supervisorAvatar.querySelector("img");
      if (image) {
        const gpSupervisorImages = {
          "arvind-kumar": "supervisor-arvind.jpg",
          "priya-sharma": "supervisor-priya.jpg",
          "manoj-tiwari": "supervisor-manoj.jpg",
          "sunita-devi": "supervisor-sunita.jpg",
        };
        image.src = `assets/media/avatars/${gpSupervisorImages[gp.supervisorSlug] || "supervisor-arvind.jpg"}`;
        image.alt = gp.supervisor;
      }
    }
    if (problemsHeading)
      problemsHeading.textContent = `Reported Problems (${gp.name})`;
    if (phoneLink) {
      phoneLink.href = "tel:1234567890";
      phoneLink.textContent = formatIndianMobileNumber(gp.phone);
    }
    if (supervisorLink)
      supervisorLink.href = `supervisor-details.html?supervisor=${gp.supervisorSlug}`;
  }
});
