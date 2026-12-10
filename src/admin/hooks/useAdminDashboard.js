
import { useQuery } from "@tanstack/react-query";
import apiClient from "../../services/apiClient";

const getDashboardData = async () => {
  const [productsResponse, usersResponse, ordersResponse] =
    await Promise.all([
      apiClient.get("/products"),
      apiClient.get("/users"),
      apiClient.get("/orders"),
    ]);

  return {
    products: productsResponse.data,
    users: usersResponse.data,
    orders: ordersResponse.data,
  };
};

export default function useAdminDashboard() {
  return useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: getDashboardData,
  });
}
