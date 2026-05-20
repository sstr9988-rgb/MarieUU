document.addEventListener("DOMContentLoaded", () => {
  updateCartBadge();
  renderCart();
  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (Cart.count() > 0) window.location.href = "checkout.html";
  });
  document.getElementById("clearBtn").addEventListener("click", () => {
    if (!Cart.count()) return;
    if (confirm("장바구니를 비우시겠습니까?")) {
      Cart.clear();
      renderCart();
      showToast("장바구니를 비웠습니다.");
    }
  });
});

window.addEventListener("cart:changed", renderCart);

function renderCart() {
  const container = document.getElementById("cartItems");
  const items = Cart.getAll();

  if (items.length === 0) {
    container.innerHTML = '<div class="empty-state">장바구니가 비어 있습니다.</div>';
  } else {
    container.innerHTML = items.map((item) => `
      <article class="cart-item">
        <div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${formatPrice(item.price)}</p>
        </div>
        <div class="qty-control">
          <button type="button" data-id="${escapeHtml(item.id)}" data-delta="-1">-</button>
          <input value="${Number(item.quantity)}" readonly aria-label="수량">
          <button type="button" data-id="${escapeHtml(item.id)}" data-delta="1">+</button>
        </div>
        <strong>${formatPrice(item.price * item.quantity)}</strong>
        <button class="btn btn-ghost remove-btn" type="button" data-id="${escapeHtml(item.id)}">삭제</button>
      </article>
    `).join("");
  }

  document.querySelectorAll(".qty-control button").forEach((button) => {
    button.addEventListener("click", () => {
      const item = Cart.getAll().find((cartItem) => cartItem.id === button.dataset.id);
      if (!item) return;
      Cart.update(item.id, item.quantity + Number(button.dataset.delta));
    });
  });

  document.querySelectorAll(".remove-btn").forEach((button) => {
    button.addEventListener("click", () => Cart.remove(button.dataset.id));
  });

  document.getElementById("itemCount").textContent = Cart.count();
  document.getElementById("subtotal").textContent = formatPrice(Cart.total());
  document.getElementById("total").textContent = formatPrice(Cart.total());
  document.getElementById("checkoutBtn").disabled = items.length === 0;
}
