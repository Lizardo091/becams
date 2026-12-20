import React, { useState, useEffect } from 'react';
import { 
  Search, 
  ShoppingCart, 
  SlidersHorizontal, 
  Sparkles, 
  Heart, 
  User,
  Headphones,
  Globe,
  ArrowRight, 
  ArrowUpDown, 
  Check,
  ShieldCheck,
  Truck,
  RotateCcw
} from 'lucide-react';
import { PRODUCTS, CATEGORIES, INITIAL_REVIEWS } from './data';
import { Product, CartItem, Category, PantModel, ProductReview } from './types';
import ProductCard from './components/ProductCard';
import ProductDetailPage from './components/ProductDetailPage';
import CartDrawer, { getCartItemKey, sortCartItems } from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';

export default function App() {
  // --- States ---
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [unselectedKeys, setUnselectedKeys] = useState<string[]>([]);
  const [lastAddedInfo, setLastAddedInfo] = useState<{ key: string; timestamp: number } | null>(null);

  // Filters & Sorting
  const [activeCategory, setActiveCategory] = useState<Category>('Todos');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'recommended' | 'low-high' | 'high-low'>('recommended');
  
  // Newsletter subscription
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

  // Favorites
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  // Reviews & Helpful votes
  const [reviews, setReviews] = useState<ProductReview[]>(INITIAL_REVIEWS);
  const [helpfulReviewIds, setHelpfulReviewIds] = useState<string[]>([]);

  // --- LocalStorage & URL Hash Persistence ---
  useEffect(() => {
    const savedCart = localStorage.getItem('becams_cart');
    if (savedCart) {
      try {
        const parsedCart: CartItem[] = JSON.parse(savedCart);
        const normalized = parsedCart.map((item) => ({
          ...item,
          selectedModel: item.selectedModel || 'Clásico',
        }));
        setCartItems(sortCartItems(normalized));
      } catch (e) {
        console.error('Error loading cart from localStorage', e);
      }
    }
    const savedFavs = localStorage.getItem('becams_favorites');
    if (savedFavs) {
      try {
        setFavorites(JSON.parse(savedFavs));
      } catch (e) {
        console.error('Error loading favorites from localStorage', e);
      }
    }
    const savedReviews = localStorage.getItem('becams_reviews');
    if (savedReviews) {
      try {
        const customReviews: ProductReview[] = JSON.parse(savedReviews);
        setReviews([...customReviews, ...INITIAL_REVIEWS]);
      } catch (e) {
        console.error('Error loading reviews from localStorage', e);
      }
    }
    const savedHelpful = localStorage.getItem('becams_helpful_reviews');
    if (savedHelpful) {
      try {
        setHelpfulReviewIds(JSON.parse(savedHelpful));
      } catch (e) {
        console.error('Error loading helpful votes from localStorage', e);
      }
    }

    const syncProductFromHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#producto/')) {
        const productId = hash.replace('#producto/', '');
        const found = PRODUCTS.find((p) => p.id === productId) || null;
        setSelectedProduct(found);
      } else {
        setSelectedProduct(null);
      }
    };

    syncProductFromHash();
    window.addEventListener('hashchange', syncProductFromHash);
    return () => window.removeEventListener('hashchange', syncProductFromHash);
  }, []);

  const saveCartToLocalStorage = (newCart: CartItem[]) => {
    const sorted = sortCartItems(newCart);
    setCartItems(sorted);
    localStorage.setItem('becams_cart', JSON.stringify(sorted));
  };

  const handleToggleFavorite = (productId: string) => {
    const updated = favorites.includes(productId)
      ? favorites.filter((id) => id !== productId)
      : [...favorites, productId];
    setFavorites(updated);
    localStorage.setItem('becams_favorites', JSON.stringify(updated));
  };

  // --- Cart Handlers ---
  const addItemToCartState = (
    product: Product,
    size: string,
    color: { name: string; class: string },
    quantity = 1,
    model: PantModel = 'Clásico'
  ) => {
    const newItem: CartItem = {
      product,
      quantity,
      selectedSize: size,
      selectedColor: color,
      selectedModel: model,
    };
    const itemKey = getCartItemKey(newItem);
    setUnselectedKeys((prev) => prev.filter((k) => k !== itemKey));

    const existingIndex = cartItems.findIndex(
      (item) =>
        item.product.id === product.id &&
        item.selectedSize === size &&
        item.selectedColor.name === color.name &&
        (item.selectedModel || 'Clásico') === model
    );

    if (existingIndex > -1) {
      const updatedCart = [...cartItems];
      updatedCart[existingIndex] = {
        ...updatedCart[existingIndex],
        selectedModel: model,
        quantity: updatedCart[existingIndex].quantity + quantity,
      };
      saveCartToLocalStorage(updatedCart);
    } else {
      saveCartToLocalStorage([...cartItems, newItem]);
    }
    return itemKey;
  };

  const handleAddToCart = (
    product: Product,
    size: string,
    color: { name: string; class: string },
    quantity = 1,
    model: PantModel = 'Clásico'
  ) => {
    const addedKey = addItemToCartState(product, size, color, quantity, model);
    setLastAddedInfo({ key: addedKey, timestamp: Date.now() });
    setIsCartOpen(true);
  };

  const handleBuyNow = (
    product: Product,
    size: string,
    color: { name: string; class: string },
    quantity: number,
    model: PantModel = 'Clásico'
  ) => {
    addItemToCartState(product, size, color, quantity, model);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  const handleToggleSelectCartItem = (key: string) => {
    setUnselectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleToggleSelectAllCart = () => {
    const allKeys = cartItems.map(getCartItemKey);
    const hasUnselected = allKeys.some((k) => unselectedKeys.includes(k));
    if (hasUnselected) {
      setUnselectedKeys([]);
    } else {
      setUnselectedKeys(allKeys);
    }
  };

  const handleUpdateQuantity = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(index);
      return;
    }
    const updatedCart = [...cartItems];
    updatedCart[index].quantity = newQuantity;
    saveCartToLocalStorage(updatedCart);
  };

  const handleRemoveItem = (index: number) => {
    const removedKey = getCartItemKey(cartItems[index]);
    const updatedCart = cartItems.filter((_, i) => i !== index);
    saveCartToLocalStorage(updatedCart);
    setUnselectedKeys((prev) => prev.filter((k) => k !== removedKey));
  };

  const handleClearCheckedOutCart = () => {
    const remaining = cartItems.filter((item) => unselectedKeys.includes(getCartItemKey(item)));
    saveCartToLocalStorage(remaining);
  };

  // --- Dedicated Product Detail Page Handlers ---
  const handleViewDetails = (product: Product) => {
    setSelectedProduct(product);
    window.location.hash = `producto/${product.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToCatalog = () => {
    setSelectedProduct(null);
    if (window.location.hash.startsWith('#producto/')) {
      window.history.pushState('', document.title, window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // --- Reviews Handlers ---
  const handleAddReview = (newReviewData: Omit<ProductReview, 'id' | 'date' | 'helpfulCount' | 'verified'>) => {
    const today = new Date();
    const formattedDate = today.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const created: ProductReview = {
      ...newReviewData,
      id: `rev-custom-${Date.now()}`,
      date: formattedDate,
      verified: false,
      helpfulCount: 0,
    };

    const updatedReviews = [created, ...reviews];
    setReviews(updatedReviews);

    const customOnly = updatedReviews.filter((r) => r.id.startsWith('rev-custom-'));
    localStorage.setItem('becams_reviews', JSON.stringify(customOnly));
  };

  const handleToggleHelpful = (reviewId: string) => {
    const alreadyHelpful = helpfulReviewIds.includes(reviewId);
    const updatedIds = alreadyHelpful
      ? helpfulReviewIds.filter((id) => id !== reviewId)
      : [...helpfulReviewIds, reviewId];

    setHelpfulReviewIds(updatedIds);
    localStorage.setItem('becams_helpful_reviews', JSON.stringify(updatedIds));

    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, helpfulCount: Math.max(0, r.helpfulCount + (alreadyHelpful ? -1 : 1)) }
          : r
      )
    );
  };

  // --- Calculations ---
  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const selectedCartCount = cartItems
    .filter((item) => !unselectedKeys.includes(getCartItemKey(item)))
    .reduce((acc, item) => acc + item.quantity, 0);

  // --- Filter and Sort Logic ---
  const filteredProducts = PRODUCTS.filter((product) => {
    const matchesCategory = activeCategory === 'Todos' || product.category === activeCategory;
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          product.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFavorite = !showFavoritesOnly || favorites.includes(product.id);
    return matchesCategory && matchesSearch && matchesFavorite;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'low-high') {
      return a.price - b.price;
    }
    if (sortBy === 'high-low') {
      return b.price - a.price;
    }
    return 0; // Default recommended (inherent dataset order)
  });

  // --- Newsletter submit handler ---
  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
      setTimeout(() => setNewsletterSubscribed(false), 4000);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProduct) {
      setSelectedProduct(null);
      if (window.location.hash.startsWith('#producto/')) {
        window.history.pushState('', document.title, window.location.pathname + window.location.search);
      }
      setTimeout(() => {
        document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="app-root-container" className="min-h-screen bg-zinc-50/40 text-zinc-900 flex items-start font-sans selection:bg-zinc-900 selection:text-white">
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
      
      {/* Top Banner Alert */}
      <div className="bg-zinc-950 text-white py-2 px-4 text-center text-xs font-medium flex items-center justify-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse shrink-0" />
        <span>Campaña Navideña BECAMS: 1–3 unid desde S/ 37.00 · 4+ unid baja S/ 2.00 en todas las tallas (desde S/ 35.00).</span>
      </div>

      {/* Primary Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-zinc-200 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[68px] flex items-center justify-between gap-4 sm:gap-8">
          
          {/* Logo */}
          <button
            type="button"
            onClick={handleBackToCatalog}
            className="shrink-0 font-display text-xl sm:text-[26px] font-semibold tracking-[0.34em] text-zinc-950 uppercase select-none hover:opacity-80 transition-opacity"
          >
            BECAMS
          </button>

          {/* Desktop Search */}
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-xl">
            <div className="flex w-full h-10 rounded-md border border-zinc-900 bg-white overflow-hidden focus-within:ring-2 focus-within:ring-zinc-950/15 transition-all">
              <input
                id="search-input-desktop"
                type="text"
                placeholder="Pantalones drill..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-white text-zinc-900 placeholder:text-zinc-500 text-sm px-4 focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Buscar pantalones drill"
                className="w-12 bg-zinc-950 hover:bg-zinc-800 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <Search className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </form>

          {/* Right Header Navigation Icons */}
          <div className="flex items-center gap-4 sm:gap-5 text-zinc-950">
            <a
              href="#newsletter-section"
              aria-label="Comunidad BECAMS"
              title="Comunidad y descuentos BECAMS"
              className="p-1 hover:text-zinc-600 transition-colors"
            >
              <User className="w-5 h-5 stroke-[1.75]" />
            </a>

            {/* Cart Button */}
            <button
              id="btn-open-cart-header"
              type="button"
              onClick={() => setIsCartOpen((prev) => !prev)}
              aria-label="Abrir o cerrar carrito"
              className="p-1 hover:text-zinc-600 transition-colors flex items-center gap-1"
            >
              <ShoppingCart className="w-5 h-5 stroke-[1.75]" />
              <span className="text-xs font-bold tabular-nums">{cartCount}</span>
            </button>

            {/* Favorites Button */}
            <button
              id="btn-favorites-header"
              type="button"
              onClick={() => {
                setShowFavoritesOnly((prev) => !prev);
                if (selectedProduct) {
                  handleBackToCatalog();
                }
                setTimeout(() => {
                  document.getElementById('catalog-section')?.scrollIntoView({ behavior: 'smooth' });
                }, 60);
              }}
              aria-label="Ver favoritos"
              title={showFavoritesOnly ? 'Mostrar todos los pantalones' : 'Filtrar favoritos'}
              className={`p-1 transition-colors flex items-center gap-1 ${
                showFavoritesOnly ? 'text-rose-600' : 'hover:text-zinc-600'
              }`}
            >
              <Heart className={`w-5 h-5 stroke-[1.75] ${showFavoritesOnly ? 'fill-current' : ''}`} />
              <span className="text-xs font-bold tabular-nums">{favorites.length}</span>
            </button>

            <a
              id="header-btn-support-whatsapp"
              href={`https://api.whatsapp.com/send/?phone=51922421401&text=${encodeURIComponent(
                'Hola BECAMS, necesito ayuda o soporte con una consulta sobre los pantalones en tela drill.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Soporte por WhatsApp"
              title="Soporte por WhatsApp: +51 922 421 401"
              className="hidden sm:inline-flex p-1 hover:text-zinc-600 transition-colors"
            >
              <Headphones className="w-5 h-5 stroke-[1.75]" />
            </a>

            <a
              href="#catalog-section"
              aria-label="Catálogo en español"
              title="BECAMS — Español"
              className="hidden sm:inline-flex p-1 hover:text-zinc-600 transition-colors"
            >
              <Globe className="w-5 h-5 stroke-[1.75]" />
            </a>
          </div>
        </div>

        {/* Mobile Search Input Row */}
        <form onSubmit={handleSearchSubmit} className="md:hidden border-t border-zinc-100 px-4 py-2.5 bg-white">
          <div className="flex w-full h-9 rounded-md border border-zinc-900 bg-white overflow-hidden">
            <input
              id="search-input-mobile"
              type="text"
              placeholder="Pantalones drill..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-white text-zinc-900 placeholder:text-zinc-500 text-sm px-3.5 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Buscar pantalones drill"
              className="w-11 bg-zinc-950 hover:bg-zinc-800 text-white flex items-center justify-center transition-colors shrink-0"
            >
              <Search className="w-4 h-4 stroke-[2.2]" />
            </button>
          </div>
        </form>
      </header>

      {/* --- Main Contents --- */}
      <main className="flex-1">
        {selectedProduct ? (
          <ProductDetailPage
            product={selectedProduct}
            allProducts={PRODUCTS}
            reviews={reviews}
            helpfulReviewIds={helpfulReviewIds}
            isFavorite={favorites.includes(selectedProduct.id)}
            cartCount={selectedCartCount}
            onBack={handleBackToCatalog}
            onSelectProduct={handleViewDetails}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onToggleFavorite={handleToggleFavorite}
            onAddReview={handleAddReview}
            onToggleHelpful={handleToggleHelpful}
          />
        ) : (
          <>
        {/* Elegant Hero Banner */}
        <section id="hero-banner" className="relative overflow-hidden bg-zinc-900 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8">
          {/* Background Video */}
          <video
            src="/assets/aistudio/gemini_generated_video_aa6f13ba_32a006b3.mp4"
            autoPlay
            loop
            muted
            playsInline
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          />
          {/* Dark gradient overlay for text contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/85 via-zinc-950/65 to-zinc-950/45 pointer-events-none"></div>

          <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            
            {/* Hero text */}
            <div className="space-y-6 max-w-lg text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#641b1f]/85 text-white text-xs font-semibold backdrop-blur-xs border border-white/15">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Campaña Navideña · Tela Drill 2026
              </span>
              
              <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Pantalones BECAMS en Tela Drill Premium
              </h1>
              
              <p className="text-zinc-200 text-base sm:text-lg leading-relaxed">
                Confeccionamos pantalones en tela drill de alto gramaje, corte limpio y gran resistencia. Iniciamos con nuestra línea exclusiva en drill; pronto sumaremos nuevas prendas.
              </p>

              <div className="pt-2 flex flex-wrap gap-4">
                <a
                  href="#catalog-section"
                  className="px-6 py-3 bg-white text-zinc-950 hover:bg-zinc-100 rounded-xl text-sm font-bold shadow-md hover:shadow-lg transition-all flex items-center gap-2 group"
                >
                  Explorar Pantalones
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    // Open a default highly rated product
                    const popular = PRODUCTS.find(p => p.tag === 'Popular') || PRODUCTS[0];
                    handleViewDetails(popular);
                  }}
                  className="px-6 py-3 bg-zinc-900/75 hover:bg-zinc-800/85 backdrop-blur-md text-white rounded-xl text-sm font-semibold border border-white/15 transition-all"
                >
                  Ver Más Vendido
                </button>
              </div>

              {/* Direct WhatsApp Inquiry & Social Links */}
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <a
                  id="hero-btn-whatsapp"
                  href={`https://api.whatsapp.com/send/?phone=51922421401&text=${encodeURIComponent(
                    'Hola BECAMS, quisiera consultar sobre los pantalones en tela drill de la Campaña Navideña (tallas, colores y envíos).'
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#25D366] hover:bg-[#1fb857] text-zinc-950 text-xs font-bold shadow-md transition-all"
                >
                  <svg className="w-4 h-4 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.516.078-1.172.109-1.891-.125-.438-.141-1-.328-1.719-.641-3.016-1.297-4.984-4.328-5.141-4.531-.141-.203-1.234-1.641-1.234-3.125 0-1.484.781-2.219 1.063-2.516.281-.297.609-.375.813-.375.203 0 .406.016.578.016.188 0 .438-.078.688.516.25.609.859 2.094.938 2.25.078.156.125.344.016.547-.094.203-.156.328-.297.5-.156.172-.313.391-.453.516-.156.156-.313.313-.141.625.188.297.813 1.344 1.734 2.172 1.188 1.063 2.203 1.391 2.5 1.547.297.156.469.125.641-.078.188-.203.75-.875.953-1.172.203-.297.406-.25.672-.156.281.094 1.766.828 2.063.984.297.156.5.234.578.359.078.125.078.734-.172 1.438z" />
                  </svg>
                  Consultar por WhatsApp
                </a>

                <a
                  id="hero-btn-tiktok"
                  href="https://www.tiktok.com/@becams1"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900/80 hover:bg-zinc-950 backdrop-blur-md text-white text-xs font-semibold border border-white/15 transition-all"
                >
                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.69a8.18 8.18 0 0 0 4.78 1.52V6.76a4.85 4.85 0 0 1-1.01-.07z" />
                  </svg>
                  TikTok
                </a>

                <a
                  id="hero-btn-facebook"
                  href="https://www.facebook.com/Becams091/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-zinc-900/80 hover:bg-[#1877F2] backdrop-blur-md text-white text-xs font-semibold border border-white/15 transition-all"
                >
                  <svg className="w-3.5 h-3.5 fill-current shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.84c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.57v1.89h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z" />
                  </svg>
                  Facebook
                </a>
              </div>
            </div>

            {/* Hero Image Collage or visual anchor */}
            <div className="hidden lg:grid grid-cols-12 gap-4 items-center">
              <button
                id="hero-product-green"
                type="button"
                onClick={() => {
                  const greenPant = PRODUCTS.find(p => p.id === 'prod-6') || PRODUCTS[0];
                  handleViewDetails(greenPant);
                }}
                aria-label="Ver y comprar Pantalón Drill BECAMS Verde Oliva"
                className="col-span-7 rounded-3xl overflow-hidden aspect-[4/5] bg-zinc-800 shadow-2xl relative group cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-white/80"
              >
                <img
                  src="/assets/aistudio/Polish_20261219_193731032_69c49476.jpg"
                  alt="Pantalón BECAMS en tela drill verde oliva"
                  className="w-full h-full object-cover object-[47%_48%] scale-[1.08] group-hover:scale-[1.12] transition-transform duration-700"
                />
                <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-white">Drill Verde Oliva</p>
                    <p className="text-[11px] text-zinc-200 tabular-nums">
                      1–3: S/ 37.00 · 4+ unid: S/ 35.00
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-zinc-950 text-[11px] font-bold">
                    Comprar <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </button>
              <div className="col-span-5 space-y-4">
                <button
                  id="hero-product-beige"
                  type="button"
                  onClick={() => {
                    const beigePant = PRODUCTS.find(p => p.id === 'prod-5') || PRODUCTS[0];
                    handleViewDetails(beigePant);
                  }}
                  aria-label="Ver y comprar Pantalón Drill BECAMS Beige Arena"
                  className="w-full block rounded-2xl overflow-hidden aspect-square bg-zinc-800 shadow-xl relative group cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-white/80"
                >
                  <img
                    src="/assets/aistudio/1796317214479_d87a45db.jpg"
                    alt="Pantalón Drill BECAMS Beige Arena"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-black/75 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">Drill Beige Arena</p>
                      <p className="text-[11px] text-zinc-200 tabular-nums">
                        1–3: S/ 37.00 · 4+ unid: S/ 35.00
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-zinc-950 text-[11px] font-bold">
                      Ver <ArrowRight className="w-3 h-3" />
                    </span>
                  </div>
                </button>
                <div className="rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-900/75 backdrop-blur-md shadow-xl p-6 border border-white/10 flex flex-col justify-between">
                  <div className="flex items-center gap-1.5 text-amber-400">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <svg key={i} className="w-4 h-4 fill-current" viewBox="0 0 20 20"><path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/></svg>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-200 italic">"La tela drill es fantástica. Un corte limpio, firme y muy cómodo para todo el día."</p>
                  <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-400">— Carlos M.</span>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* Benefits Strip */}
        <section className="bg-white border-b border-zinc-100 py-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto bg-zinc-100 border border-zinc-200/70 rounded-xl px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between divide-y sm:divide-y-0 divide-zinc-200/80">
            <div className="w-full sm:flex-1 flex flex-col items-center py-3 sm:py-1 sm:px-4">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center shrink-0 border border-zinc-200/60">
                  <Truck className="w-4.5 h-4.5 text-zinc-800" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Despacho Rápido por Agencia</h4>
                  <p className="text-xs text-zinc-500">Enviamos por Shalom, Olva, Marvisur o Flores</p>
                </div>
              </div>
              <span className="mt-2.5 h-[3px] w-14 rounded-full bg-[#641b1f]" />
            </div>

            <div className="hidden sm:block w-px h-9 bg-zinc-300/80 shrink-0" />

            <div className="w-full sm:flex-1 flex flex-col items-center py-3 sm:py-1 sm:px-4">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center shrink-0 border border-zinc-200/60">
                  <RotateCcw className="w-4.5 h-4.5 text-zinc-800" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Devolución en 30 días</h4>
                  <p className="text-xs text-zinc-500">Cambio de talla o reembolso garantizado</p>
                </div>
              </div>
              <span className="mt-2.5 h-[3px] w-14 rounded-full bg-[#641b1f]" />
            </div>

            <div className="hidden sm:block w-px h-9 bg-zinc-300/80 shrink-0" />

            <div className="w-full sm:flex-1 flex flex-col items-center py-3 sm:py-1 sm:px-4">
              <div className="flex items-center gap-3.5 text-left">
                <div className="w-9 h-9 rounded-full bg-white/80 flex items-center justify-center shrink-0 border border-zinc-200/60">
                  <ShieldCheck className="w-4.5 h-4.5 text-zinc-800" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900">Tela Drill de Alto Gramaje</h4>
                  <p className="text-xs text-zinc-500">Algodón resistente con costuras reforzadas</p>
                </div>
              </div>
              <span className="mt-2.5 h-[3px] w-14 rounded-full bg-[#641b1f]" />
            </div>
          </div>
        </section>

        {/* --- Catalog Section --- */}
        <section id="catalog-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          
          {/* Filters, Search Counters and Sorting controls header */}
          <div className="space-y-6 mb-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 tracking-tight">Pantalones Drill BECAMS</h2>
                <p className="text-xs sm:text-sm text-zinc-500 mt-1 tabular-nums">
                  Precios en Soles (PEN): 1–3 unid a <strong className="text-zinc-800">S/ 37.00</strong> (28–34) y <strong className="text-zinc-800">S/ 40.00</strong> (36–38) · Desde 4 unid baja <strong className="text-emerald-700">S/ 2.00 c/u</strong>: <strong className="text-emerald-700">S/ 35.00</strong> y <strong className="text-emerald-700">S/ 38.00</strong>.
                </p>
              </div>

              {/* Sorting Select */}
              <div className="flex items-center gap-2.5 self-start md:self-auto">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5 shrink-0">
                  <ArrowUpDown className="w-3.5 h-3.5" /> Ordenar por:
                </span>
                <select
                  id="select-sort-by"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="bg-white text-zinc-800 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-950 transition-all cursor-pointer"
                >
                  <option value="recommended">Recomendado</option>
                  <option value="low-high">Menor precio</option>
                  <option value="high-low">Mayor precio</option>
                </select>
              </div>
            </div>

            {/* Category Filter Pills Row */}
            <div className="flex flex-wrap items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
              <div className="p-1 bg-zinc-100 rounded-xl flex gap-1">
                {CATEGORIES.map((category) => (
                  <button
                    id={`btn-category-${category}`}
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-1.5 text-xs font-medium rounded-lg transition-all whitespace-nowrap ${
                      activeCategory === category
                        ? 'bg-white text-zinc-950 shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              {searchQuery && (
                <button
                  id="btn-clear-search-pills"
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-3 py-1.5 rounded-xl border border-dashed border-zinc-200 text-zinc-500 hover:text-zinc-950 hover:border-zinc-400 text-xs font-medium flex items-center gap-1"
                >
                  Limpiar búsqueda "{searchQuery}" &times;
                </button>
              )}

              {showFavoritesOnly && (
                <button
                  id="btn-clear-favorites-filter"
                  type="button"
                  onClick={() => setShowFavoritesOnly(false)}
                  className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 text-xs font-medium flex items-center gap-1"
                >
                  Solo favoritos &times;
                </button>
              )}
            </div>

            {/* Search Results Count */}
            <div className="text-xs text-zinc-400 font-medium">
              Mostrando <span className="text-zinc-700 font-semibold">{sortedProducts.length}</span> de <span className="text-zinc-700 font-semibold">{PRODUCTS.length}</span> pantalones drill en catálogo
            </div>
          </div>

          {/* Product Cards Grid */}
          {sortedProducts.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-zinc-100 p-6">
              <SlidersHorizontal className="w-10 h-10 text-zinc-300 mx-auto mb-4" />
              <h3 className="text-zinc-800 font-bold text-base mb-1">No se encontraron resultados</h3>
              <p className="text-zinc-500 text-sm max-w-sm mx-auto mb-6">
                Prueba buscando otra palabra clave o restaurando los filtros activos.
              </p>
              <button
                id="btn-reset-catalog-filters"
                type="button"
                onClick={() => {
                  setActiveCategory('Todos');
                  setSearchQuery('');
                  setShowFavoritesOnly(false);
                }}
                className="px-4 py-2 bg-zinc-950 hover:bg-zinc-800 text-white font-semibold text-xs rounded-xl"
              >
                Restaurar Filtros
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {sortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onViewDetails={handleViewDetails}
                  onAddToCart={handleAddToCart}
                  isFavorite={favorites.includes(product.id)}
                  onToggleFavorite={handleToggleFavorite}
                />
              ))}
            </div>
          )}

        </section>

        {/* Brand Newsletter Engagement Block */}
        <section id="newsletter-section" className="bg-zinc-100 border-t border-zinc-200/60 py-16 px-4">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <span className="text-xs font-bold uppercase tracking-widest text-[#641b1f] block">
              Campaña Navideña BECAMS
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950">
              Aprovecha nuestros descuentos navideños en Tela Drill
            </h2>
            <p className="text-zinc-600 text-sm max-w-xl mx-auto leading-relaxed tabular-nums">
              Por campaña navideña: lleva de <strong className="text-zinc-900">1 a 3 unidades a S/ 37.00</strong> (tallas 28–34) o <strong className="text-zinc-900">S/ 40.00</strong> (36–38), y desde <strong className="text-emerald-700">4 unidades baja S/ 2.00 en todas las tallas</strong> (S/ 35.00 y S/ 38.00). Suscríbete para recibir más novedades y lanzamientos.
            </p>

            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                id="input-newsletter-email"
                type="email"
                required
                placeholder="Ingresa tu correo electrónico"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 px-4 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950"
              />
              <button
                id="btn-newsletter-subscribe"
                type="submit"
                className="px-6 py-2.5 bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-sm rounded-xl shadow-xs transition-colors whitespace-nowrap"
              >
                Suscribirme
              </button>
            </form>

            {newsletterSubscribed && (
              <p className="text-emerald-600 text-xs font-semibold flex items-center justify-center gap-1.5">
                <Check className="w-4 h-4" /> ¡Te has suscrito con éxito! Recibirás nuestras novedades y próximos lanzamientos BECAMS.
              </p>
            )}
          </div>
        </section>
          </>
        )}

      </main>

      {/* Modern Minimal Footer */}
      <footer className="bg-white border-t border-zinc-100 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          
          {/* Col 1: Brand block */}
          <div className="space-y-4">
            <span className="font-display text-lg font-semibold tracking-[0.3em] text-zinc-950 uppercase block">
              BECAMS
            </span>
            <p className="text-xs text-zinc-500 leading-relaxed max-w-xs">
              Especialistas en pantalones en tela drill de alto gramaje y corte impecable. Nueva colección 2026; próximamente más prendas.
            </p>
          </div>

          {/* Col 2: Colecciones */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-widest">Línea Drill</h4>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Negro'); }} className="hover:text-zinc-900 transition-colors">Drill Negro</button></li>
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Blanco'); }} className="hover:text-zinc-900 transition-colors">Drill Blanco Hueso</button></li>
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Marrón'); }} className="hover:text-zinc-900 transition-colors">Drill Marrón Tierra</button></li>
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Gris'); }} className="hover:text-zinc-900 transition-colors">Drill Gris Pizarra</button></li>
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Beige'); }} className="hover:text-zinc-900 transition-colors">Drill Beige Arena</button></li>
              <li><button type="button" onClick={() => { handleBackToCatalog(); setActiveCategory('Pantalones Drill'); setSearchQuery('Verde'); }} className="hover:text-zinc-900 transition-colors">Drill Verde Oliva</button></li>
            </ul>
          </div>

          {/* Col 3: Soporte */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-widest">Servicio al Cliente</h4>
            <ul className="space-y-2 text-xs text-zinc-500">
              <li><a href="#catalog-section" className="hover:text-zinc-900 transition-colors">Guía de Tallas Drill (28 - 38)</a></li>
              <li><a href="#catalog-section" className="hover:text-zinc-900 transition-colors">Cuidado de la Tela Drill</a></li>
              <li><a href="#catalog-section" className="hover:text-zinc-900 transition-colors">Cambios y Devoluciones</a></li>
              <li><a href="#catalog-section" className="hover:text-zinc-900 transition-colors">Envíos y Seguimiento</a></li>
            </ul>
          </div>

          {/* Col 4: Legal & Details */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold text-zinc-800 uppercase tracking-widest">Contacto</h4>
            <p className="text-xs text-zinc-500 leading-relaxed">
              ¿Preguntas sobre tallas o pedidos?<br />
              <span className="font-semibold text-zinc-900">contacto@becams.com</span>
            </p>
            <p className="text-xs text-zinc-400">
              Pedidos coordinados directamente por WhatsApp con envío por agencia a todo el país.
            </p>
          </div>

        </div>

        {/* Footer Bottom Row */}
        <div className="max-w-7xl mx-auto pt-8 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-zinc-400 font-medium">
          <p>© 2026 BECAMS. Especialistas en pantalones de tela drill.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-zinc-900 transition-colors">Aviso Legal</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Privacidad</a>
            <a href="#" className="hover:text-zinc-900 transition-colors">Cookies</a>
          </div>
        </div>
      </footer>
      </div>

      {/* --- Side Cart Panel (Docked on desktop, Drawer on mobile) --- */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cartItems={cartItems}
        unselectedKeys={unselectedKeys}
        lastAddedInfo={lastAddedInfo}
        onToggleSelectItem={handleToggleSelectCartItem}
        onToggleSelectAll={handleToggleSelectAllCart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCheckoutOpen(true);
        }}
      />

      {/* --- Checkout Modal --- */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cartItems.filter((item) => !unselectedKeys.includes(getCartItemKey(item)))}
        onClearCart={handleClearCheckedOutCart}
      />

    </div>
  );
}
