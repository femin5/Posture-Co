
import apiClient from "./apiClient";

const getProducts = async () => {
  const response = await apiClient.get("/products");

  return response.data.filter((product) => product.active !== false);
};

export default getProducts;
