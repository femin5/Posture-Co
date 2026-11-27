
import apiClient from "../services/apiClient";

const getProducts = async () => {
  const response = await apiClient.get("/products");
  return response.data;
};

export default getProducts;

