export type Category = 'Todos' | 'Pantalones Drill';
export type PantModel = 'Clásico' | 'Semipitillo';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Category;
  image: string;
  images?: string[];
  sizes: string[];
  colors: { name: string; class: string }[];
  rating: number;
  reviewsCount: number;
  tag?: string; // e.g., 'Nuevo', 'Oferta', 'Popular'
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: { name: string; class: string };
  selectedModel?: PantModel;
}

export interface ShippingDetails {
  fullName: string;
  dni: string;
  phone: string;
  shippingAgency: string;
  customAgency: string;
  destination: string;
  notes: string;
}

export interface ProductReview {
  id: string;
  productId: string;
  author: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  sizePurchased: string;
  colorPurchased: string;
  fit: 'Ajustado' | 'Fiel a la talla' | 'Holgado';
  verified: boolean;
  helpfulCount: number;
}
