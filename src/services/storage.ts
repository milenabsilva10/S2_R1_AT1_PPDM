import AsyncStorage from "@react-native-async-storage/async-storage"
import { Product } from "../types/Product";

const Product_KEY = '@todo_app:Product';



export const saveProduct = async (Product: Product[]): Promise<void> => {

    const jsonValue = JSON.stringify(Product);
    await AsyncStorage.setItem(Product_KEY, jsonValue)
}

export const loadProduct = async (): Promise<Product[]> => {
    try {
        const jsonValue = await AsyncStorage.getItem(Product_KEY);

        
        return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (error) {
        console.error('Error ao carregar Produtos ao AsyncStorange:', error)
        return []
        
    }
}