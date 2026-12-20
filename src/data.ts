import { PantModel, Product, ProductReview } from './types';

export const CATEGORIES = ['Todos', 'Pantalones Drill'] as const;

export const PANT_MODELS: { id: PantModel; label: string; subtitle: string }[] = [
  { id: 'Clásico', label: 'Clásico', subtitle: 'Corte recto tradicional' },
  { id: 'Semipitillo', label: 'Semipitillo', subtitle: 'Entalle semi ajustado' },
];

export function getSizePricing(size: string, totalUnits = 1): {
  price: number;
  originalPrice: number;
  discountPercent: number;
  isBulkTier: boolean;
  retailPrice: number;
  bulkPrice: number;
} {
  const num = Number(size);
  const isPlusSize = !Number.isNaN(num) && num >= 36;
  const retailPrice = isPlusSize ? 40 : 37;
  const bulkPrice = isPlusSize ? 38 : 35;
  const originalPrice = isPlusSize ? 50 : 40;
  const isBulkTier = totalUnits >= 4;
  const price = isBulkTier ? bulkPrice : retailPrice;
  const discountPercent = Math.round(((originalPrice - price) / originalPrice) * 100);
  return { price, originalPrice, discountPercent, isBulkTier, retailPrice, bulkPrice };
}

export function formatPEN(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

export const PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Pantalón Drill BECAMS Negro',
    description: 'Pantalón en tela drill color negro intenso de corte clásico, algodón de alto gramaje resistente y acabado limpio para un look sobrio.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/1796317278244_509211d0.jpg',
    images: [
      '/assets/aistudio/1796317278244_509211d0.jpg',
      '/assets/aistudio/IMG_20261203_142735_7f7da580.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Negro', class: 'bg-zinc-900 border border-zinc-800' }
    ],
    rating: 4.9,
    reviewsCount: 128,
    tag: 'Popular'
  },
  {
    id: 'prod-2',
    name: 'Pantalón Drill BECAMS Blanco Hueso',
    description: 'Pantalón en tela drill color blanco hueso crema, tejido fresco y estructurado ideal para combinar con estilo limpio y moderno.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/1796317267898_20ca91e7.jpg',
    images: [
      '/assets/aistudio/1796317267898_20ca91e7.jpg',
      '/assets/aistudio/IMG_20261203_135821_3cecc07f.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Blanco Hueso', class: 'bg-[#ebe6dc] border border-zinc-300' }
    ],
    rating: 4.8,
    reviewsCount: 94,
    tag: 'Nuevo'
  },
  {
    id: 'prod-3',
    name: 'Pantalón Drill BECAMS Marrón Tierra',
    description: 'Pantalón en tela drill color marrón tierra cálido, confeccionado con costuras reforzadas, bolsillos clásicos y caída atemporal.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/1796317255705_1480293a.jpg',
    images: [
      '/assets/aistudio/1796317255705_1480293a.jpg',
      '/assets/aistudio/IMG_20261203_140117_0ab54481.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Marrón Tierra', class: 'bg-[#6b5344] border border-amber-950' }
    ],
    rating: 4.8,
    reviewsCount: 76,
    tag: 'Premium'
  },
  {
    id: 'prod-4',
    name: 'Pantalón Drill BECAMS Gris Pizarra',
    description: 'Pantalón en tela drill color gris pizarra urbano, suave al tacto y de gran durabilidad para acompañarte en el ritmo diario.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/1796317247553_6055d363.jpg',
    images: [
      '/assets/aistudio/1796317247553_6055d363.jpg',
      '/assets/aistudio/IMG_20261203_140811_0440b755.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Gris Pizarra', class: 'bg-[#5c6166] border border-zinc-600' }
    ],
    rating: 4.7,
    reviewsCount: 83,
    tag: 'Básico'
  },
  {
    id: 'prod-5',
    name: 'Pantalón Drill BECAMS Beige Arena',
    description: 'Pantalón en tela drill color beige arena natural, cómodo y versátil para vestir casual o semiformal en cualquier temporada.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/1796317214479_d87a45db.jpg',
    images: [
      '/assets/aistudio/1796317214479_d87a45db.jpg',
      '/assets/aistudio/IMG_20261203_135503_38568c3f.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Beige Arena', class: 'bg-[#c5b39b] border border-zinc-300' }
    ],
    rating: 4.9,
    reviewsCount: 112,
    tag: 'Oferta'
  },
  {
    id: 'prod-6',
    name: 'Pantalón Drill BECAMS Verde Oliva',
    description: 'Pantalón en tela drill color verde oliva militar, algodón de alto gramaje con corte recto clásico y costuras reforzadas para uso diario.',
    price: 37.00,
    category: 'Pantalones Drill',
    image: '/assets/aistudio/Polish_20261219_193731032_69c49476.jpg',
    images: [
      '/assets/aistudio/Polish_20261219_193731032_69c49476.jpg',
      '/assets/aistudio/IMG_20261203_134839_df6ae671.jpg'
    ],
    sizes: ['28', '30', '32', '34', '36', '38'],
    colors: [
      { name: 'Verde Oliva', class: 'bg-[#5c6848] border border-zinc-700' }
    ],
    rating: 4.9,
    reviewsCount: 89,
    tag: 'Exclusivo'
  }
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'prod-1',
    author: 'Carlos Mendoza',
    rating: 5,
    title: 'Tela drill gruesa y caída impecable',
    comment: 'Compré el negro en talla 30 y el calce es exacto. La tela tiene muy buen cuerpo, no se arruga fácil y las costuras vienen bien reforzadas. Lo uso tanto para oficina como casual.',
    date: '10 dic 2026',
    sizePurchased: '30',
    colorPurchased: 'Negro',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 18
  },
  {
    id: 'rev-2',
    productId: 'prod-1',
    author: 'Diego Paredes',
    rating: 5,
    title: 'Negro intenso que no pierde color',
    comment: 'Ya lleva tres lavadas y mantiene el tono negro firme. Muy cómodo en la cintura y el largo 30 queda perfecto con zapatillas.',
    date: '04 dic 2026',
    sizePurchased: '32',
    colorPurchased: 'Negro',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 9
  },
  {
    id: 'rev-3',
    productId: 'prod-1',
    author: 'Luis Salazar',
    rating: 4,
    title: 'Muy buena calidad de confección',
    comment: 'Excelente acabado en los bolsillos y la etiqueta de cuero. Si buscas un ajuste algo más suelto en piernas puedes pedir una talla arriba, pero la 32 me quedó justa como esperaba.',
    date: '27 nov 2026',
    sizePurchased: '32',
    colorPurchased: 'Negro',
    fit: 'Ajustado',
    verified: true,
    helpfulCount: 5
  },
  {
    id: 'rev-4',
    productId: 'prod-2',
    author: 'Mateo Quispe',
    rating: 5,
    title: 'El blanco hueso se ve súper elegante',
    comment: 'Tenía dudas de si traslucía, pero como es tela drill de alto gramaje no transparenta nada. Combina con camisas oscuras y zapatillas blancas.',
    date: '09 dic 2026',
    sizePurchased: '30',
    colorPurchased: 'Blanco Hueso',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 14
  },
  {
    id: 'rev-5',
    productId: 'prod-2',
    author: 'Andrés Vega',
    rating: 5,
    title: 'Fresco y con muy buen corte',
    comment: 'Llegó en dos días bien doblado con sus etiquetas BECAMS. La textura del drill se siente premium desde el primer uso.',
    date: '01 dic 2026',
    sizePurchased: '34',
    colorPurchased: 'Blanco Hueso',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 7
  },
  {
    id: 'rev-6',
    productId: 'prod-3',
    author: 'Sebastián Ríos',
    rating: 5,
    title: 'Color marrón tierra espectacular',
    comment: 'Es exactamente el tono tierra de las fotos. Se nota la calidad en las costuras y los remaches. Sin duda pediré el beige arena pronto.',
    date: '08 dic 2026',
    sizePurchased: '32',
    colorPurchased: 'Marrón Tierra',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 11
  },
  {
    id: 'rev-7',
    productId: 'prod-3',
    author: 'Fernando Castro',
    rating: 4,
    title: 'Resistente para uso diario',
    comment: 'Muy cómodo para caminar todo el día. La tela drill cede apenas lo necesario para no sentirse rígida.',
    date: '29 nov 2026',
    sizePurchased: '34',
    colorPurchased: 'Marrón Tierra',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 4
  },
  {
    id: 'rev-8',
    productId: 'prod-4',
    author: 'Javier Torres',
    rating: 5,
    title: 'Gris pizarra muy combinable',
    comment: 'Buen punto medio entre formal e informal. Las terminaciones del bolsillo trasero están muy bien logradas.',
    date: '07 dic 2026',
    sizePurchased: '30',
    colorPurchased: 'Gris Pizarra',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 10
  },
  {
    id: 'rev-9',
    productId: 'prod-4',
    author: 'Rodrigo Navarro',
    rating: 4,
    title: 'Buen corte recto/clásico',
    comment: 'Talla correcta y tela suave al tacto. Llegó rápido y sin problemas.',
    date: '25 nov 2026',
    sizePurchased: '36',
    colorPurchased: 'Gris Pizarra',
    fit: 'Holgado',
    verified: true,
    helpfulCount: 3
  },
  {
    id: 'rev-10',
    productId: 'prod-5',
    author: 'Alejandro Ruiz',
    rating: 5,
    title: 'Mi favorito de toda la colección',
    comment: 'El beige arena queda increíble con polos negros o blancos. La tela drill es firme y cómoda a la vez.',
    date: '11 dic 2026',
    sizePurchased: '30',
    colorPurchased: 'Beige Arena',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 16
  },
  {
    id: 'rev-11',
    productId: 'prod-5',
    author: 'Gabriel Flores',
    rating: 5,
    title: 'Calidad superior al precio',
    comment: 'Se siente igual o mejor que pantalones de marcas mucho más caras. Excelente compra.',
    date: '02 dic 2026',
    sizePurchased: '32',
    colorPurchased: 'Beige Arena',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 8
  },
  {
    id: 'rev-12',
    productId: 'prod-6',
    author: 'Renato Herrera',
    rating: 5,
    title: 'El verde oliva tiene un tono espectacular',
    comment: 'Lo vi primero en la portada y lo pedí en talla 32. El color verde oliva es exacto, elegante y la tela drill mantiene su forma todo el día.',
    date: '12 dic 2026',
    sizePurchased: '32',
    colorPurchased: 'Verde Oliva',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 15
  },
  {
    id: 'rev-13',
    productId: 'prod-6',
    author: 'Joaquín Morales',
    rating: 5,
    title: 'Excelente resistencia y corte limpio',
    comment: 'Muy buena confección en los bolsillos traseros y pretina firme. Queda perfecto con polos blancos o negros.',
    date: '05 dic 2026',
    sizePurchased: '30',
    colorPurchased: 'Verde Oliva',
    fit: 'Fiel a la talla',
    verified: true,
    helpfulCount: 6
  }
];
