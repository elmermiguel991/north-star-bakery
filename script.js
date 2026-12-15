// North Star Bakery - Interactive Menu, Browser Storage & Form Validation

const STORAGE_KEYS = {
  favorites: "northStarFavorites",
  category: "northStarSelectedCategory",
  customerDraft: "northStarCustomerDraft"
};

const MENU_ITEMS = [
  {
    id: "country-sourdough",
    name: "Country Sourdough Loaf",
    category: "Breads",
    price: "$8–$10",
    description: "Slow-fermented hearth bread with a caramelized crust and open crumb."
  },
  {
    id: "seeded-multigrain",
    name: "Seeded Multigrain Batard",
    category: "Breads",
    price: "$7–$9",
    description: "Hearty loaf packed with sunflower, flax, and sesame seeds."
  },
  {
    id: "dinner-rolls",
    name: "Soft Sandwich & Dinner Rolls",
    category: "Breads",
    price: "$5–$7",
    description: "Tender rolls ideal for family dinners and weekend sliders."
  },
  {
    id: "butter-croissant",
    name: "Classic Butter Croissant",
    category: "Pastries",
    price: "$4.00–$4.75",
    description: "Crisp, honeycomb layers with a rich butter finish."
  },
  {
    id: "morning-bun",
    name: "Cardamom & Cinnamon Morning Bun",
    category: "Pastries",
    price: "$4.50–$5.25",
    description: "Warm spiced swirl rolled in sugar and citrus zest."
  },
  {
    id: "fruit-galette",
    name: "Seasonal Fruit Galette & Danish",
    category: "Pastries",
    price: "$4.50–$6.50",
    description: "Filled with orchard fruit compote and vanilla pastry cream."
  },
  {
    id: "vanilla-berry-cake",
    name: "Vanilla Bean & Berry Layer Cake",
    category: "Cakes",
    price: "$32–$55",
    description: "Fluffy sponge layered with whipped mascarpone and fresh berries."
  },
  {
    id: "chocolate-fudge-cake",
    name: "Dark Chocolate Fudge Cake",
    category: "Cakes",
    price: "$34–$60",
    description: "Rich cocoa cake finished with smooth dark chocolate ganache."
  },
  {
    id: "carrot-walnut-cake",
    name: "Carrot & Walnut Cake",
    category: "Cakes",
    price: "$30–$50",
    description: "Spiced cake with toasted walnuts and tangy cream cheese frosting."
  }
];

const appState = {
  selectedCategory: "all",
  searchTerm: "",
  favorites: []
};

function loadSavedFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveFavoritesToStorage(favoritesArray) {
  try {
    localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favoritesArray));
  } catch (error) {
    // Ignore storage quota or private mode issues
  }
}

function loadSavedCategory() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.category);
    const validCategories = ["all", "Breads", "Pastries", "Cakes"];
    return validCategories.includes(saved) ? saved : "all";
  } catch (error) {
    return "all";
  }
}

function saveCategoryToStorage(category) {
  try {
    localStorage.setItem(STORAGE_KEYS.category, category);
  } catch (error) {
    // Ignore storage errors
  }
}

function getFilteredMenuItems() {
  const query = appState.searchTerm.trim().toLowerCase();

  return MENU_ITEMS.filter((item) => {
    const matchesCategory =
      appState.selectedCategory === "all" || item.category === appState.selectedCategory;
    const matchesQuery =
      query === "" ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });
}

function renderMenuCards() {
  const container = document.getElementById("menu-results");
  if (!container) {
    return;
  }

  const items = getFilteredMenuItems();
  container.innerHTML = "";

  if (items.length === 0) {
    const emptyText = document.createElement("p");
    emptyText.className = "empty-message";
    emptyText.textContent = "No bakery items match your current filter or search.";
    container.appendChild(emptyText);
    return;
  }

  items.forEach((item) => {
    const isSaved = appState.favorites.includes(item.id);

    const card = document.createElement("article");
    card.className = "menu-card";

    const meta = document.createElement("div");
    meta.className = "menu-card-meta";

    const categorySpan = document.createElement("span");
    categorySpan.textContent = item.category;

    const priceSpan = document.createElement("span");
    priceSpan.className = "menu-card-price";
    priceSpan.textContent = item.price;

    meta.appendChild(categorySpan);
    meta.appendChild(priceSpan);

    const title = document.createElement("h3");
    title.className = "menu-card-title";
    title.textContent = item.name;

    const desc = document.createElement("p");
    desc.className = "menu-card-desc";
    desc.textContent = item.description;

    const button = document.createElement("button");
    button.type = "button";
    button.className = isSaved ? "fav-toggle-btn saved" : "fav-toggle-btn";
    button.textContent = isSaved ? "Saved in Favorites" : "Save to Favorites";
    button.setAttribute("aria-pressed", String(isSaved));
    button.addEventListener("click", () => toggleFavoriteItem(item.id));

    card.appendChild(meta);
    card.appendChild(title);
    card.appendChild(desc);
    card.appendChild(button);
    container.appendChild(card);
  });
}

function renderFavoritesList() {
  const listEl = document.getElementById("favorites-list");
  const countEl = document.getElementById("favorites-count");
  if (!listEl || !countEl) {
    return;
  }

  countEl.textContent = String(appState.favorites.length);
  listEl.innerHTML = "";

  if (appState.favorites.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.className = "empty-message";
    emptyItem.textContent = "No saved favorites yet. Click 'Save to Favorites' on any item above.";
    listEl.appendChild(emptyItem);
    return;
  }

  appState.favorites.forEach((favId) => {
    const foundItem = MENU_ITEMS.find((entry) => entry.id === favId);
    if (!foundItem) {
      return;
    }

    const li = document.createElement("li");

    const label = document.createElement("span");
    label.textContent = `${foundItem.name} (${foundItem.price})`;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "remove-fav-btn";
    removeBtn.textContent = "Remove";
    removeBtn.setAttribute("aria-label", `Remove ${foundItem.name} from favorites`);
    removeBtn.addEventListener("click", () => toggleFavoriteItem(foundItem.id));

    li.appendChild(label);
    li.appendChild(removeBtn);
    listEl.appendChild(li);
  });
}

function toggleFavoriteItem(itemId) {
  const index = appState.favorites.indexOf(itemId);
  if (index === -1) {
    appState.favorites.push(itemId);
  } else {
    appState.favorites.splice(index, 1);
  }

  saveFavoritesToStorage(appState.favorites);
  renderMenuCards();
  renderFavoritesList();
}

function clearAllFavorites() {
  appState.favorites = [];
  saveFavoritesToStorage(appState.favorites);
  renderMenuCards();
  renderFavoritesList();
}

function updateActiveFilterButton(activeCategory) {
  const buttons = document.querySelectorAll(".filter-btn");
  buttons.forEach((btn) => {
    const btnCategory = btn.getAttribute("data-category");
    const isCurrent = btnCategory === activeCategory;
    btn.classList.toggle("active", isCurrent);
    btn.setAttribute("aria-pressed", String(isCurrent));
  });
}

function initMenuFeature() {
  const menuContainer = document.getElementById("menu-results");
  if (!menuContainer) {
    return;
  }

  appState.favorites = loadSavedFavorites();
  appState.selectedCategory = loadSavedCategory();
  updateActiveFilterButton(appState.selectedCategory);

  const filterButtons = document.querySelectorAll(".filter-btn");
  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const chosenCategory = btn.getAttribute("data-category") || "all";
      appState.selectedCategory = chosenCategory;
      saveCategoryToStorage(chosenCategory);
      updateActiveFilterButton(chosenCategory);
      renderMenuCards();
    });
  });

  const searchInput = document.getElementById("menu-search");
  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      appState.searchTerm = event.target.value;
      renderMenuCards();
    });
  }

  const clearBtn = document.getElementById("clear-favorites-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", clearAllFavorites);
  }

  renderMenuCards();
  renderFavoritesList();
}

function setFieldFeedback(inputEl, errorEl, message) {
  if (!inputEl || !errorEl) {
    return;
  }
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add("input-error");
    inputEl.setAttribute("aria-invalid", "true");
  } else {
    inputEl.classList.remove("input-error");
    inputEl.removeAttribute("aria-invalid");
  }
}

function isValidEmail(value) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(value.trim());
}

function validateNameField(inputEl, errorEl) {
  const trimmed = inputEl.value.trim();
  if (trimmed === "") {
    setFieldFeedback(inputEl, errorEl, "Please enter your full name.");
    return false;
  }
  if (trimmed.length < 2) {
    setFieldFeedback(inputEl, errorEl, "Name must be at least 2 characters long.");
    return false;
  }
  setFieldFeedback(inputEl, errorEl, "");
  return true;
}

function validateEmailField(inputEl, errorEl) {
  const trimmed = inputEl.value.trim();
  if (trimmed === "") {
    setFieldFeedback(inputEl, errorEl, "Please enter your email address.");
    return false;
  }
  if (!isValidEmail(trimmed)) {
    setFieldFeedback(inputEl, errorEl, "Please enter a valid email address (such as name@example.com).");
    return false;
  }
  setFieldFeedback(inputEl, errorEl, "");
  return true;
}

function validatePickupDateField(inputEl, errorEl) {
  if (!inputEl.value) {
    setFieldFeedback(inputEl, errorEl, "Please choose a pickup date.");
    return false;
  }
  const [yearStr, monthStr, dayStr] = inputEl.value.split("-");
  const selectedDate = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (Number.isNaN(selectedDate.getTime()) || selectedDate < today) {
    setFieldFeedback(inputEl, errorEl, "Pickup date cannot be in the past.");
    return false;
  }
  setFieldFeedback(inputEl, errorEl, "");
  return true;
}

function validateRequestTypeField(selectEl, errorEl) {
  if (!selectEl.value) {
    setFieldFeedback(selectEl, errorEl, "Please select a request type.");
    return false;
  }
  setFieldFeedback(selectEl, errorEl, "");
  return true;
}

function validateDetailsField(textareaEl, errorEl) {
  const trimmed = textareaEl.value.trim();
  if (trimmed === "") {
    setFieldFeedback(textareaEl, errorEl, "Please enter item details or your question.");
    return false;
  }
  if (trimmed.length < 8) {
    setFieldFeedback(textareaEl, errorEl, "Please provide at least 8 characters of detail.");
    return false;
  }
  setFieldFeedback(textareaEl, errorEl, "");
  return true;
}

function saveCustomerDraft(nameInput, emailInput) {
  try {
    const draftData = {
      customerName: nameInput.value,
      customerEmail: emailInput.value
    };
    localStorage.setItem(STORAGE_KEYS.customerDraft, JSON.stringify(draftData));
  } catch (error) {
    // Ignore storage errors
  }
}

function restoreCustomerDraft(nameInput, emailInput) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.customerDraft);
    if (!raw) {
      return;
    }
    const draft = JSON.parse(raw);
    if (draft && typeof draft.customerName === "string" && !nameInput.value) {
      nameInput.value = draft.customerName;
    }
    if (draft && typeof draft.customerEmail === "string" && !emailInput.value) {
      emailInput.value = draft.customerEmail;
    }
  } catch (error) {
    // Ignore storage errors
  }
}

function initContactFormValidation() {
  const form = document.getElementById("inquiry-form");
  if (!form) {
    return;
  }

  const nameInput = document.getElementById("customer-name");
  const nameError = document.getElementById("customer-name-error");
  const emailInput = document.getElementById("customer-email");
  const emailError = document.getElementById("customer-email-error");
  const dateInput = document.getElementById("pickup-date");
  const dateError = document.getElementById("pickup-date-error");
  const typeSelect = document.getElementById("request-type");
  const typeError = document.getElementById("request-type-error");
  const detailsTextarea = document.getElementById("item-details");
  const detailsError = document.getElementById("item-details-error");
  const statusBox = document.getElementById("form-status");

  restoreCustomerDraft(nameInput, emailInput);

  nameInput.addEventListener("input", () => {
    saveCustomerDraft(nameInput, emailInput);
    if (nameInput.classList.contains("input-error")) {
      validateNameField(nameInput, nameError);
    }
  });

  emailInput.addEventListener("input", () => {
    saveCustomerDraft(nameInput, emailInput);
    if (emailInput.classList.contains("input-error")) {
      validateEmailField(emailInput, emailError);
    }
  });

  dateInput.addEventListener("change", () => {
    if (dateInput.classList.contains("input-error")) {
      validatePickupDateField(dateInput, dateError);
    }
  });

  typeSelect.addEventListener("change", () => {
    if (typeSelect.classList.contains("input-error")) {
      validateRequestTypeField(typeSelect, typeError);
    }
  });

  detailsTextarea.addEventListener("input", () => {
    if (detailsTextarea.classList.contains("input-error")) {
      validateDetailsField(detailsTextarea, detailsError);
    }
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const isNameOk = validateNameField(nameInput, nameError);
    const isEmailOk = validateEmailField(emailInput, emailError);
    const isDateOk = validatePickupDateField(dateInput, dateError);
    const isTypeOk = validateRequestTypeField(typeSelect, typeError);
    const isDetailsOk = validateDetailsField(detailsTextarea, detailsError);

    const allValid = isNameOk && isEmailOk && isDateOk && isTypeOk && isDetailsOk;

    if (!allValid) {
      if (statusBox) {
        statusBox.className = "form-status error";
        statusBox.textContent = "Please fix the highlighted fields above before submitting your request.";
      }
      const firstInvalid = form.querySelector(".input-error");
      if (firstInvalid) {
        firstInvalid.focus();
      }
      return;
    }

    saveCustomerDraft(nameInput, emailInput);
    if (statusBox) {
      statusBox.className = "form-status success";
      statusBox.textContent =
        "Your request has been validated and prepared for North Star Bakery. We will follow up regarding your pickup details.";
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenuFeature();
  initContactFormValidation();
});
