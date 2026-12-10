
export const getStatus = (status) =>
  String(status || "Placed").trim().toLowerCase();

export function getDashboardStats(products = [], users = [], orders = []) {
  const validOrders = orders.filter(
    (order) => order && typeof order === "object"
  );

  const cancelledOrders = validOrders.filter(
    (order) => getStatus(order.status) === "cancelled"
  );

  
  const revenueOrders = validOrders.filter((order) =>
    ["shipped", "delivered"].includes(getStatus(order.status))
  );

  const revenue = revenueOrders.reduce(
    (sum, order) => sum + (Number(order.total) || 0),
    0
  );


  const pending = validOrders.filter((order) =>
    ["placed", "pending"].includes(getStatus(order.status))
  ).length;

  const lowStock = products.filter((product) => {
    const stock = Number(product.stock) || 0;
    return stock > 0 && stock <= 5;
  }).length;

  const outOfStock = products.filter(
    (product) => (Number(product.stock) || 0) <= 0
  ).length;

  const availableStock = products.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const blockedUsers = users.filter(
    (user) => user.isBlocked
  ).length;

  const recent = [...validOrders]
    .sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime() || 0;
      const dateB = new Date(b.createdAt || 0).getTime() || 0;

      return dateB - dateA;
    })
    .slice(0, 6);

  return {
    validOrders,
    cancelledOrders,
    revenueOrders,
    revenue,
    pending,
    lowStock,
    outOfStock,
    availableStock,
    blockedUsers,
    recent,
  };
}
