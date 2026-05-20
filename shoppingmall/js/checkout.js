document.addEventListener("DOMContentLoaded", () => {
  if (Cart.count() === 0) {
    window.location.href = "cart.html";
    return;
  }
  updateCartBadge();
  renderOrderItems();
  restoreDraft();
  setupDraftSave();
  document.getElementById("checkoutForm").addEventListener("submit", submitOrder);
});

function renderOrderItems() {
  const items = Cart.getAll();
  document.getElementById("orderItems").innerHTML = items.map((item) => `
    <div class="order-item">
      <span>${escapeHtml(item.name)} x ${Number(item.quantity)}</span>
      <strong>${formatPrice(item.price * item.quantity)}</strong>
    </div>
  `).join("");
  document.getElementById("total").textContent = formatPrice(Cart.total());
}

function setupDraftSave() {
  document.querySelectorAll("#checkoutForm input, #checkoutForm textarea").forEach((field) => {
    field.addEventListener("input", saveDraft);
    field.addEventListener("change", saveDraft);
  });
}

function saveDraft() {
  const draft = {
    customerName: document.getElementById("customerName").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
    memo: document.getElementById("memo").value
  };
  sessionStorage.setItem(STORAGE_KEYS.checkoutDraft, JSON.stringify(draft));
}

function restoreDraft() {
  const draft = readJson(STORAGE_KEYS.checkoutDraft, null);
  if (!draft) return;
  document.getElementById("customerName").value = draft.customerName || "";
  document.getElementById("phone").value = draft.phone || "";
  document.getElementById("address").value = draft.address || "";
  document.getElementById("memo").value = draft.memo || "";
}

async function submitOrder(event) {
  event.preventDefault();
  const submitButton = event.target.querySelector("button[type='submit']");
  submitButton.disabled = true;
  submitButton.textContent = "저장 중";

  try {
    const order = await createOrder({
      customerName: document.getElementById("customerName").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      address: document.getElementById("address").value.trim(),
      memo: document.getElementById("memo").value.trim(),
      items: Cart.getAll(),
      totalPrice: Cart.total()
    });

    Cart.clear();
    sessionStorage.removeItem(STORAGE_KEYS.checkoutDraft);
    window.location.href = `success.html?orderId=${encodeURIComponent(order.id)}`;
  } catch (error) {
    console.error(error);
    showToast("주문 저장 중 오류가 발생했습니다.", "error");
    submitButton.disabled = false;
    submitButton.textContent = "주문 저장";
  }
}
