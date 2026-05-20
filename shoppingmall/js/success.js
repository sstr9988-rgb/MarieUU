document.addEventListener("DOMContentLoaded", async () => {
  updateCartBadge();
  const orderId = new URLSearchParams(window.location.search).get("orderId");
  if (!orderId) {
    window.location.href = "index.html";
    return;
  }

  const order = await getOrder(orderId);
  if (!order) {
    showToast("주문 정보를 찾을 수 없습니다.", "error");
    return;
  }

  document.getElementById("orderId").textContent = order.orderId || order.id;
  document.getElementById("orderDate").textContent = formatDate(order.createdAt);
  document.getElementById("orderAmount").textContent = formatPrice(order.totalPrice);
  document.getElementById("orderStatus").textContent = ORDER_STATUS[order.orderStatus] || order.orderStatus;
});
