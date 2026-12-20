import React, { useState, useEffect, useMemo } from 'react';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Star,
  ShoppingBag,
  Check,
  ShieldCheck,
  Truck,
  RotateCcw,
  Heart,
  Share2,
  ThumbsUp,
  Ruler,
  MessageSquarePlus,
  BadgeCheck,
  SlidersHorizontal,
  Maximize2,
  X
} from 'lucide-react';
import { PantModel, Product, ProductReview } from '../types';
import { formatPEN, getSizePricing, PANT_MODELS } from '../data';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  reviews: ProductReview[];
  helpfulReviewIds: string[];
  isFavorite: boolean;
  cartCount?: number;
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: { name: string; class: string }, quantity?: number, model?: PantModel) => void;
  onBuyNow: (product: Product, size: string, color: { name: string; class: string }, quantity: number, model?: PantModel) => void;
  onToggleFavorite: (productId: string) => void;
  onAddReview: (review: Omit<ProductReview, 'id' | 'date' | 'helpfulCount' | 'verified'>) => void;
  onToggleHelpful: (reviewId: string) => void;
}

const SIZE_GUIDE = [
  { size: '28', waist: '71 – 74 cm', hip: '89 – 92 cm', length: '100 cm' },
  { size: '30', waist: '76 – 79 cm', hip: '94 – 97 cm', length: '101 cm' },
  { size: '32', waist: '81 – 84 cm', hip: '99 – 102 cm', length: '103 cm' },
  { size: '34', waist: '86 – 89 cm', hip: '104 – 107 cm', length: '105 cm' },
  { size: '36', waist: '91 – 95 cm', hip: '109 – 113 cm', length: '106 cm' },
  { size: '38', waist: '96 – 100 cm', hip: '114 – 118 cm', length: '107 cm' },
];

export default function ProductDetailPage({
  product,
  allProducts,
  reviews,
  helpfulReviewIds,
  isFavorite,
  cartCount = 0,
  onBack,
  onSelectProduct,
  onAddToCart,
  onBuyNow,
  onToggleFavorite,
  onAddReview,
  onToggleHelpful,
}: ProductDetailPageProps) {
  const [selectedModel, setSelectedModel] = useState<PantModel>('Clásico');
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || '28');
  const [selectedColor, setSelectedColor] = useState<{ name: string; class: string }>(
    product.colors[0] || { name: 'Negro', class: 'bg-zinc-900' }
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState<boolean>(false);
  const [addedMessage, setAddedMessage] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [showSizeGuide, setShowSizeGuide] = useState<boolean>(false);

  const productImages = useMemo(
    () => (product.images && product.images.length > 0 ? product.images : [product.image]),
    [product]
  );
  const currentImage = productImages[activeImageIndex] || product.image;

  // Reviews UI states
  const [ratingFilter, setRatingFilter] = useState<number | 'all'>('all');
  const [reviewSort, setReviewSort] = useState<'helpful' | 'recent' | 'highest'>('helpful');
  const [showReviewForm, setShowReviewForm] = useState<boolean>(false);
  const [reviewSubmitted, setReviewSubmitted] = useState<boolean>(false);

  // New review form states
  const [newAuthor, setNewAuthor] = useState<string>('');
  const [newRating, setNewRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [newTitle, setNewTitle] = useState<string>('');
  const [newComment, setNewComment] = useState<string>('');
  const [newSize, setNewSize] = useState<string>(product.sizes[0] || '28');
  const [newFit, setNewFit] = useState<'Ajustado' | 'Fiel a la talla' | 'Holgado'>('Fiel a la talla');

  // Reset product selections when switching garments
  useEffect(() => {
    setSelectedModel('Clásico');
    setSelectedSize(product.sizes[0] || '28');
    setSelectedColor(product.colors[0] || { name: 'Negro', class: 'bg-zinc-900' });
    setQuantity(1);
    setActiveImageIndex(0);
    setIsImageLightboxOpen(false);
    setAddedMessage(false);
    setNewSize(product.sizes[0] || '28');
    setRatingFilter('all');
    setShowReviewForm(false);
    setReviewSubmitted(false);
  }, [product]);

  // Keyboard Escape & scroll lock for fullscreen image viewer (flat-lay only)
  useEffect(() => {
    if (!isImageLightboxOpen || activeImageIndex !== 1) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsImageLightboxOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isImageLightboxOpen, activeImageIndex]);

  // Reviews for this product
  const productReviews = useMemo(
    () => reviews.filter((r) => r.productId === product.id),
    [reviews, product.id]
  );

  // Average rating & breakdown
  const { averageRating, totalReviewsCount, breakdown, fitCounts } = useMemo(() => {
    const count = productReviews.length;
    if (count === 0) {
      return {
        averageRating: product.rating,
        totalReviewsCount: product.reviewsCount,
        breakdown: [5, 4, 3, 2, 1].map((star) => ({ star, count: 0, percent: 0 })),
        fitCounts: { Ajustado: 0, 'Fiel a la talla': 100, Holgado: 0 },
      };
    }
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = Number((sum / count).toFixed(1));
    const bd = [5, 4, 3, 2, 1].map((star) => {
      const c = productReviews.filter((r) => r.rating === star).length;
      return { star, count: c, percent: Math.round((c / count) * 100) };
    });
    const fitA = Math.round((productReviews.filter((r) => r.fit === 'Ajustado').length / count) * 100);
    const fitF = Math.round((productReviews.filter((r) => r.fit === 'Fiel a la talla').length / count) * 100);
    const fitH = Math.max(0, 100 - fitA - fitF);

    return {
      averageRating: avg,
      totalReviewsCount: product.reviewsCount + Math.max(0, count - 2),
      breakdown: bd,
      fitCounts: { Ajustado: fitA, 'Fiel a la talla': fitF, Holgado: fitH },
    };
  }, [productReviews, product.rating, product.reviewsCount]);

  // Filtered and sorted reviews
  const visibleReviews = useMemo(() => {
    const filtered =
      ratingFilter === 'all'
        ? productReviews
        : productReviews.filter((r) => r.rating === ratingFilter);

    return [...filtered].sort((a, b) => {
      if (reviewSort === 'helpful') return b.helpfulCount - a.helpfulCount;
      if (reviewSort === 'highest') return b.rating - a.rating;
      return 0; // recent: new items are prepended first
    });
  }, [productReviews, ratingFilter, reviewSort]);

  const otherProducts = useMemo(
    () => allProducts.filter((p) => p.id !== product.id),
    [allProducts, product.id]
  );

  const handleAdd = () => {
    onAddToCart(product, selectedSize, selectedColor, quantity, selectedModel);
    setAddedMessage(true);
    setTimeout(() => setAddedMessage(false), 2500);
  };

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
      }
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAuthor.trim() || !newComment.trim()) return;

    onAddReview({
      productId: product.id,
      author: newAuthor.trim(),
      rating: newRating,
      title: newTitle.trim() || `Excelente pantalón drill ${selectedColor.name}`,
      comment: newComment.trim(),
      sizePurchased: newSize,
      colorPurchased: selectedColor.name,
      fit: newFit,
    });

    setNewAuthor('');
    setNewRating(5);
    setNewTitle('');
    setNewComment('');
    setShowReviewForm(false);
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  return (
    <div id="product-detail-page" className="bg-white min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Top Breadcrumb & Back */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-zinc-100">
          <nav aria-label="Ruta de navegación" className="flex items-center gap-1.5 text-xs text-zinc-500 overflow-x-auto whitespace-nowrap">
            <button
              type="button"
              onClick={onBack}
              className="hover:text-zinc-950 font-medium transition-colors"
            >
              Inicio
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <button
              type="button"
              onClick={onBack}
              className="hover:text-zinc-950 font-medium transition-colors"
            >
              {product.category}
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="text-zinc-900 font-semibold truncate">{product.name}</span>
          </nav>

          <button
            id="btn-back-to-catalog"
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-700 hover:text-zinc-950 px-3 py-1.5 rounded-lg border border-zinc-200 hover:border-zinc-300 bg-zinc-50 hover:bg-zinc-100 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Volver al catálogo
          </button>
        </div>

        {/* Main 2-Column Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-8">
          {/* Left Column: Gallery (Thumbnails + Main Image) */}
          <div className="lg:col-span-7 flex flex-col-reverse sm:flex-row gap-4 lg:sticky lg:top-24 self-start">
            {/* Color Photo Angles Thumbnail Strip */}
            <div className="flex sm:flex-col gap-2.5 overflow-x-auto sm:overflow-visible pb-1 sm:pb-0 sm:w-20 shrink-0">
              {productImages.map((imgUrl, idx) => {
                const isActive = idx === activeImageIndex;
                const angleLabel = idx === 0 ? 'Doblado' : 'Tendido';
                return (
                  <button
                    key={`${product.id}-img-${idx}`}
                    type="button"
                    onClick={() => setActiveImageIndex(idx)}
                    title={`${product.name} · ${angleLabel}`}
                    aria-label={`Ver foto ${idx + 1}: ${angleLabel}`}
                    className={`relative w-16 h-20 sm:w-20 sm:h-24 rounded-xl overflow-hidden bg-zinc-100 shrink-0 border-2 transition-all ${
                      isActive
                        ? 'border-zinc-950 ring-2 ring-zinc-950/10'
                        : 'border-transparent hover:border-zinc-300 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${product.name} - ${angleLabel}`}
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover ${idx === 1 ? 'object-top' : 'object-center'}`}
                    />
                    <span className="absolute bottom-1 inset-x-1 py-0.5 rounded bg-zinc-950/75 text-white text-[9px] font-semibold text-center leading-tight">
                      {angleLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Main Large Product Image */}
            <div className="relative flex-1 rounded-2xl overflow-hidden bg-zinc-100 aspect-[3/4] border border-zinc-200/60 group">
              {activeImageIndex === 1 ? (
                <button
                  type="button"
                  onClick={() => setIsImageLightboxOpen(true)}
                  aria-label="Ver imagen completa"
                  title="Toca para ver el pantalón completo"
                  className="w-full h-full block cursor-zoom-in focus:outline-none"
                >
                  <img
                    src={currentImage}
                    alt={`${product.name} - Vista tendida`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.015]"
                  />
                </button>
              ) : (
                <img
                  src={currentImage}
                  alt={`${product.name} - Vista doblada`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              )}

              {product.tag && (
                <span className="pointer-events-none absolute top-4 left-4 px-3 py-1 text-xs font-semibold rounded-full bg-zinc-950 text-white shadow-xs">
                  {product.tag}
                </span>
              )}

              {productImages.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length)
                    }
                    aria-label="Foto anterior"
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-zinc-200 text-zinc-800 hover:bg-white shadow-sm transition-all sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveImageIndex((prev) => (prev + 1) % productImages.length)
                    }
                    aria-label="Siguiente foto"
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-white/90 border border-zinc-200 text-zinc-800 hover:bg-white shadow-sm transition-all sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <span className="pointer-events-none absolute bottom-4 left-4 px-2.5 py-1 rounded-full bg-zinc-950/75 text-white text-[11px] font-semibold backdrop-blur-xs tabular-nums">
                    {activeImageIndex + 1} / {productImages.length} · {activeImageIndex === 0 ? 'Doblado' : 'Tendido'}
                  </span>
                </>
              )}

              {activeImageIndex === 1 && (
                <button
                  type="button"
                  onClick={() => setIsImageLightboxOpen(true)}
                  aria-label="Desplegar imagen completa"
                  className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 hover:bg-white border border-zinc-200 text-zinc-900 text-[11px] font-semibold shadow-sm transition-all"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Ver completo
                </button>
              )}

              <div className="absolute top-4 right-4 flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => onToggleFavorite(product.id)}
                  aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                  className={`p-2.5 rounded-full border shadow-sm transition-all ${
                    isFavorite
                      ? 'bg-rose-500 border-rose-500 text-white'
                      : 'bg-white/95 border-zinc-200 text-zinc-700 hover:text-zinc-950'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={handleShare}
                  aria-label="Compartir prenda"
                  title="Copiar enlace"
                  className="p-2.5 rounded-full bg-white/95 border border-zinc-200 text-zinc-700 hover:text-zinc-950 shadow-sm transition-all"
                >
                  <Share2 className="w-4 h-4" />
                </button>
              </div>

              {copiedLink && (
                <div className={`absolute ${activeImageIndex === 1 ? 'bottom-14' : 'bottom-4'} right-4 px-3 py-1.5 rounded-lg bg-zinc-950 text-white text-xs font-medium shadow-lg`}>
                  Enlace copiado
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Purchase Module */}
          <div className="lg:col-span-5 space-y-6">
            {/* Delivery & Brand Kicker */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500">
              <span className="font-semibold text-emerald-700">Entrega rápida 2–4 días hábiles</span>
              <span aria-hidden="true">·</span>
              <span>BECAMS Oficial</span>
              <span aria-hidden="true">·</span>
              <span>Tela Drill 100% Algodón</span>
            </div>

            {/* Product Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-zinc-950 tracking-tight leading-snug">
                {product.name}
              </h1>

              {/* Rating & Verified Sales Summary */}
              <div className="flex flex-wrap items-center gap-3 mt-3">
                <a
                  href="#product-reviews"
                  className="inline-flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                >
                  <span className="text-sm font-bold text-zinc-900 tabular-nums">{averageRating}</span>
                  <div className="flex items-center text-amber-400">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-4 h-4 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-zinc-200 fill-current'}`}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-zinc-500 underline tabular-nums">
                    ({totalReviewsCount} reseñas)
                  </span>
                </a>
                <span className="text-zinc-300" aria-hidden="true">|</span>
                <span className="text-xs font-medium text-zinc-600 tabular-nums">
                  +{product.reviewsCount * 3} vendidos
                </span>
              </div>
            </div>

            {/* Price & Volume Tier Strip (Dynamic by Size + Quantity) */}
            {(() => {
              const projectedTotalUnits = cartCount + quantity;
              const {
                price: currentPrice,
                originalPrice: currentOriginalPrice,
                discountPercent,
                isBulkTier,
                retailPrice,
                bulkPrice,
              } = getSizePricing(selectedSize, projectedTotalUnits);
              return (
                <div className="space-y-3 pb-5 border-b border-zinc-100">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#641b1f] text-white text-[11px] font-bold tracking-wide">
                      Campaña Navideña -{discountPercent}%
                    </span>
                    <span className="text-xs font-medium text-zinc-500">
                      Moneda Peruana (PEN) · Talla {selectedSize}
                    </span>
                  </div>

                  <div className="flex items-baseline gap-3 tabular-nums">
                    <span className="text-3xl font-extrabold text-[#641b1f]">
                      {formatPEN(currentPrice)}
                    </span>
                    <span className="text-base font-semibold text-zinc-400 line-through">
                      {formatPEN(currentOriginalPrice)}
                    </span>
                    <span className="text-xs font-semibold text-emerald-700">
                      {isBulkTier ? 'Precio 4+ unid (-S/ 2.00)' : `Ahorras ${formatPEN(currentOriginalPrice - currentPrice)}`}
                    </span>
                  </div>

                  {/* Two Volume Pricing Tiers */}
                  <div className="grid grid-cols-2 gap-2.5 pt-1 tabular-nums">
                    <div
                      className={`p-2.5 rounded-xl border text-xs transition-colors ${
                        !isBulkTier
                          ? 'border-zinc-950 bg-zinc-50 text-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-500'
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        1 a 3 unidades
                      </span>
                      <span className="text-sm font-extrabold">{formatPEN(retailPrice)} c/u</span>
                    </div>
                    <div
                      className={`p-2.5 rounded-xl border text-xs transition-colors ${
                        isBulkTier
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                          : 'border-emerald-200 bg-emerald-50/40 text-emerald-900'
                      }`}
                    >
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                        4+ unidades (-S/ 2 c/u)
                      </span>
                      <span className="text-sm font-extrabold">{formatPEN(bulkPrice)} c/u</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Description */}
            <p className="text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>

            {/* Model Selector (Clásico vs Semipitillo) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Modelo: <span className="text-zinc-950 font-semibold normal-case">{selectedModel}</span>
                </span>
                <span className="text-xs text-zinc-400">2 cortes disponibles</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {PANT_MODELS.map((modelOption) => {
                  const isActive = selectedModel === modelOption.id;
                  return (
                    <button
                      key={modelOption.id}
                      id={`btn-model-${modelOption.id.toLowerCase()}`}
                      type="button"
                      onClick={() => setSelectedModel(modelOption.id)}
                      className={`p-3 rounded-xl border text-left transition-all ${
                        isActive
                          ? 'border-zinc-950 bg-zinc-950 text-white shadow-xs'
                          : 'border-zinc-200 bg-white text-zinc-800 hover:border-zinc-400'
                      }`}
                    >
                      <span className="block text-sm font-bold leading-tight">{modelOption.label}</span>
                      <span
                        className={`block text-[11px] mt-0.5 ${
                          isActive ? 'text-zinc-300' : 'text-zinc-500'
                        }`}
                      >
                        {modelOption.subtitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Variants Switcher (all 6 BECAMS drill colors) */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Color: <span className="text-zinc-950 font-semibold normal-case">{selectedColor.name}</span>
                </span>
                <span className="text-xs text-zinc-400">{allProducts.length} tonos disponibles</span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {allProducts.map((item) => {
                  const itemColor = item.colors[0];
                  const isCurrent = item.id === product.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectProduct(item)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium transition-all ${
                        isCurrent
                          ? 'border-zinc-950 bg-zinc-50 text-zinc-950 ring-1 ring-zinc-950'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      <span className={`w-4 h-4 rounded-full shrink-0 ${itemColor.class}`} />
                      <span>{itemColor.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector + Size Guide */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Talla: <span className="text-zinc-950 font-semibold normal-case">{selectedSize}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowSizeGuide((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-950 underline"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  {showSizeGuide ? 'Ocultar guía de tallas' : 'Guía de tallas'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[54px] h-11 px-4 text-sm font-semibold rounded-xl border transition-all ${
                      selectedSize === size
                        ? 'bg-zinc-950 border-zinc-950 text-white shadow-xs'
                        : 'border-zinc-200 hover:border-zinc-400 text-zinc-800 bg-white'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <p className="mt-2 text-[11px] text-zinc-500 tabular-nums leading-relaxed">
                1–3 unid: Tallas 28–34 a <strong className="text-zinc-800">S/ 37.00</strong> · 36–38 a <strong className="text-zinc-800">S/ 40.00</strong><br />
                4+ unid (-S/ 2 c/u): Tallas 28–34 a <strong className="text-emerald-700">S/ 35.00</strong> · 36–38 a <strong className="text-emerald-700">S/ 38.00</strong>
              </p>

              {showSizeGuide && (
                <div className="mt-3 p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-xs">
                  <p className="font-bold text-zinc-900 mb-2">Medidas Pantalón Drill BECAMS (cm)</p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left tabular-nums">
                      <thead>
                        <tr className="border-b border-zinc-200 text-zinc-500">
                          <th className="py-1.5 pr-3 font-semibold">Talla</th>
                          <th className="py-1.5 pr-3 font-semibold">Cintura</th>
                          <th className="py-1.5 pr-3 font-semibold">Cadera</th>
                          <th className="py-1.5 font-semibold">Largo</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-200/70 text-zinc-700">
                        {SIZE_GUIDE.map((row) => (
                          <tr key={row.size} className={row.size === selectedSize ? 'font-bold text-zinc-950' : ''}>
                            <td className="py-1.5 pr-3">{row.size}</td>
                            <td className="py-1.5 pr-3">{row.waist}</td>
                            <td className="py-1.5 pr-3">{row.hip}</td>
                            <td className="py-1.5">{row.length}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity & Primary Purchase CTAs */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3">
                {/* Quantity */}
                <div className="flex items-center border border-zinc-200 rounded-xl bg-zinc-50 p-1 h-12">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white text-zinc-700 font-semibold transition-colors"
                    aria-label="Disminuir cantidad"
                  >
                    -
                  </button>
                  <span className="w-9 text-center text-sm font-bold text-zinc-900 tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-white text-zinc-700 font-semibold transition-colors"
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                </div>

                {/* Add to Cart */}
                <button
                  id="btn-pdp-add-to-cart"
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-12 bg-zinc-950 hover:bg-zinc-800 text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all tabular-nums"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Agregar al carrito — {formatPEN(getSizePricing(selectedSize, cartCount + quantity).price * quantity)}
                </button>
              </div>

              {/* Buy Now Button */}
              <button
                id="btn-pdp-buy-now"
                type="button"
                onClick={() => onBuyNow(product, selectedSize, selectedColor, quantity, selectedModel)}
                className="w-full h-11 bg-[#641b1f] hover:bg-[#501417] text-white font-semibold text-sm rounded-xl transition-colors shadow-xs"
              >
                Comprar ahora ({selectedModel})
              </button>

              {addedMessage && (
                <div className="text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl py-2 px-3 text-xs font-semibold flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" /> ¡Agregado al carrito ({quantity}x {product.name}, Talla {selectedSize})!
                </div>
              )}
            </div>

            {/* Enterprise Guarantees & Specs */}
            <div className="pt-4 border-t border-zinc-100 space-y-3.5 text-xs">
              <div className="flex items-start gap-3">
                <Truck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-900">Despacho por agencia a todo el país</p>
                  <p className="text-zinc-500">Enviamos rápido por Shalom, Olva, Marvisur o Flores.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-900">Pedido directo por WhatsApp · Compra segura</p>
                  <p className="text-zinc-500">Coordinación personalizada y confección garantizada BECAMS.</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <RotateCcw className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-900">Devoluciones y cambios en 30 días</p>
                  <p className="text-zinc-500">Si la talla no te queda como esperabas, la cambiamos sin coste.</p>
                </div>
              </div>

              <div className="mt-2 pt-3 border-t border-zinc-100 grid grid-cols-2 gap-2 text-zinc-600">
                <div><span className="text-zinc-400">Material:</span> 100% Algodón Drill</div>
                <div><span className="text-zinc-400">Corte:</span> Clásico recto</div>
                <div><span className="text-zinc-400">Largo:</span> 30 estándar</div>
                <div><span className="text-zinc-400">Marca:</span> BECAMS</div>
              </div>
            </div>
          </div>
        </div>

        {/* --- Customer Reviews & Comments Section (Enterprise Layout) --- */}
        <section id="product-reviews" className="mt-16 pt-12 border-t border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-950 tracking-tight">
                Opiniones y Comentarios de Clientes
              </h2>
              <p className="text-xs sm:text-sm text-zinc-500 mt-1">
                Experiencias reales sobre el calce, la textura y durabilidad de la tela drill BECAMS.
              </p>
            </div>

            <button
              id="btn-toggle-review-form"
              type="button"
              onClick={() => setShowReviewForm((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold transition-colors shrink-0"
            >
              <MessageSquarePlus className="w-4 h-4" />
              {showReviewForm ? 'Cerrar formulario' : 'Escribir un comentario'}
            </button>
          </div>

          {reviewSubmitted && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-medium flex items-center gap-2">
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
              ¡Gracias por compartir tu opinión! Tu comentario ya está visible en la página.
            </div>
          )}

          {/* Review Summary Dashboard */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 bg-zinc-50 border border-zinc-200/80 rounded-2xl mb-8">
            {/* Overall Score */}
            <div className="lg:col-span-3 flex flex-col justify-center items-start lg:border-r lg:border-zinc-200 lg:pr-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-zinc-950 tabular-nums">{averageRating}</span>
                <span className="text-sm text-zinc-400 font-medium">/ 5</span>
              </div>
              <div className="flex items-center gap-1 text-amber-400 my-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${star <= Math.round(averageRating) ? 'fill-current' : 'text-zinc-200 fill-current'}`}
                  />
                ))}
              </div>
              <p className="text-xs text-zinc-500 tabular-nums">
                Basado en <strong className="text-zinc-800">{totalReviewsCount}</strong> valoraciones y <strong className="text-zinc-800">{productReviews.length}</strong> reseñas escritas
              </p>
            </div>

            {/* Star Distribution Bars */}
            <div className="lg:col-span-5 space-y-2 flex flex-col justify-center">
              {breakdown.map((row) => {
                const isSelected = ratingFilter === row.star;
                return (
                  <button
                    key={row.star}
                    type="button"
                    onClick={() => setRatingFilter(isSelected ? 'all' : row.star)}
                    className={`w-full flex items-center gap-3 text-xs group py-0.5 rounded transition-opacity ${
                      ratingFilter !== 'all' && !isSelected ? 'opacity-50 hover:opacity-100' : ''
                    }`}
                  >
                    <span className="w-16 text-left font-medium text-zinc-700 group-hover:text-zinc-950 tabular-nums">
                      {row.star} estrellas
                    </span>
                    <div className="flex-1 h-2.5 bg-zinc-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-300"
                        style={{ width: `${row.percent}%` }}
                      />
                    </div>
                    <span className="w-10 text-right text-zinc-500 font-medium tabular-nums">
                      {row.percent}%
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Fit Feedback Meter */}
            <div className="lg:col-span-4 lg:border-l lg:border-zinc-200 lg:pl-6 flex flex-col justify-center space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                  Ajuste según compradores
                </span>
              </div>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between text-zinc-600">
                  <span>Ajustado</span>
                  <span className="tabular-nums font-semibold">{fitCounts.Ajustado}%</span>
                </div>
                <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-500 rounded-full" style={{ width: `${fitCounts.Ajustado}%` }} />
                </div>

                <div className="flex justify-between text-zinc-900 font-semibold pt-1">
                  <span>Fiel a la talla</span>
                  <span className="tabular-nums">{fitCounts['Fiel a la talla']}%</span>
                </div>
                <div className="h-2 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-[#641b1f] rounded-full" style={{ width: `${fitCounts['Fiel a la talla']}%` }} />
                </div>

                <div className="flex justify-between text-zinc-600 pt-1">
                  <span>Holgado</span>
                  <span className="tabular-nums font-semibold">{fitCounts.Holgado}%</span>
                </div>
                <div className="h-1.5 bg-zinc-200 rounded-full overflow-hidden">
                  <div className="h-full bg-zinc-500 rounded-full" style={{ width: `${fitCounts.Holgado}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Write a Comment Form */}
          {showReviewForm && (
            <form
              id="form-write-review"
              onSubmit={handleReviewSubmit}
              className="mb-8 p-6 rounded-2xl border border-zinc-200 bg-white shadow-sm space-y-5"
            >
              <h3 className="text-base font-bold text-zinc-950">Comparte tu experiencia con {product.name}</h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Star Picker */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Calificación *</label>
                  <div className="flex items-center gap-1 h-10">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setNewRating(star)}
                        className="p-0.5 transition-transform hover:scale-110"
                        aria-label={`${star} estrellas`}
                      >
                        <Star
                          className={`w-6 h-6 ${
                            star <= (hoverRating || newRating)
                              ? 'text-amber-400 fill-current'
                              : 'text-zinc-300'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="ml-2 text-xs font-semibold text-zinc-600 tabular-nums">{newRating}/5</span>
                  </div>
                </div>

                {/* Size Purchased */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Talla adquirida</label>
                  <select
                    value={newSize}
                    onChange={(e) => setNewSize(e.target.value)}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  >
                    {product.sizes.map((s) => (
                      <option key={s} value={s}>Talla {s}</option>
                    ))}
                  </select>
                </div>

                {/* Fit Feedback */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">¿Cómo te quedó?</label>
                  <select
                    value={newFit}
                    onChange={(e) => setNewFit(e.target.value as 'Ajustado' | 'Fiel a la talla' | 'Holgado')}
                    className="w-full h-10 px-3 text-sm rounded-xl border border-zinc-200 bg-white focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  >
                    <option value="Ajustado">Un poco ajustado</option>
                    <option value="Fiel a la talla">Fiel a la talla</option>
                    <option value="Holgado">Un poco holgado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Tu nombre *</label>
                  <input
                    type="text"
                    required
                    value={newAuthor}
                    onChange={(e) => setNewAuthor(e.target.value)}
                    placeholder="Ej. Miguel Ángel"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Título del comentario</label>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Ej. Excelente tela drill y muy cómodo"
                    className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-950"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-700 mb-1.5">Tu comentario *</label>
                <textarea
                  required
                  rows={3}
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Cuéntanos qué te pareció la tela drill, el color, el corte y la talla..."
                  className="w-full px-4 py-2.5 text-sm rounded-xl border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-zinc-950 resize-none"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowReviewForm(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-600 hover:text-zinc-950 rounded-xl border border-zinc-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#641b1f] hover:bg-[#501417] text-white text-xs font-bold rounded-xl transition-colors"
                >
                  Publicar comentario
                </button>
              </div>
            </form>
          )}

          {/* Review Filter & Sort Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['all', 5, 4, 3, 2, 1] as const).map((starOpt) => (
                <button
                  key={String(starOpt)}
                  type="button"
                  onClick={() => setRatingFilter(starOpt)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                    ratingFilter === starOpt
                      ? 'bg-zinc-950 text-white border-zinc-950'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  {starOpt === 'all' ? `Todas (${productReviews.length})` : `${starOpt} ★`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-400" />
              <select
                value={reviewSort}
                onChange={(e) => setReviewSort(e.target.value as 'helpful' | 'recent' | 'highest')}
                className="bg-white text-zinc-800 text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 focus:outline-none focus:ring-1 focus:ring-zinc-950"
              >
                <option value="helpful">Más útiles</option>
                <option value="recent">Más recientes</option>
                <option value="highest">Mayor calificación</option>
              </select>
            </div>
          </div>

          {/* Reviews List */}
          {visibleReviews.length === 0 ? (
            <div className="text-center py-12 bg-zinc-50 rounded-2xl border border-zinc-200/70">
              <p className="text-sm font-semibold text-zinc-700">No hay comentarios con esa calificación todavía.</p>
              <button
                type="button"
                onClick={() => setRatingFilter('all')}
                className="mt-3 text-xs font-semibold text-zinc-950 underline"
              >
                Ver todos los comentarios
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200/80 border-t border-b border-zinc-200/80">
              {visibleReviews.map((review) => {
                const isHelpful = helpfulReviewIds.includes(review.id);
                const initials = review.author
                  .split(' ')
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase();

                return (
                  <article key={review.id} className="py-6 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-zinc-900 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {initials}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-zinc-950">{review.author}</span>
                            {review.verified && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                                <BadgeCheck className="w-3.5 h-3.5" />
                                Compra verificada
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-zinc-400">
                            <span>{review.date}</span>
                            <span aria-hidden="true">·</span>
                            <span>Talla: {review.sizePurchased}</span>
                            <span aria-hidden="true">·</span>
                            <span>Color: {review.colorPurchased}</span>
                            <span aria-hidden="true">·</span>
                            <span>Ajuste: {review.fit}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center text-amber-400">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${star <= review.rating ? 'fill-current' : 'text-zinc-200 fill-current'}`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="sm:pl-12 space-y-1.5">
                      <h4 className="text-sm font-bold text-zinc-900">{review.title}</h4>
                      <p className="text-sm text-zinc-600 leading-relaxed">{review.comment}</p>

                      <div className="pt-2">
                        <button
                          type="button"
                          onClick={() => onToggleHelpful(review.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-xs font-medium transition-colors ${
                            isHelpful
                              ? 'bg-zinc-950 text-white border-zinc-950'
                              : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          Útil ({review.helpfulCount})
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Other BECAMS Drill Colors */}
        <section className="mt-16 pt-10 border-t border-zinc-100 pb-8">
          <h3 className="text-lg font-bold text-zinc-950 mb-6">Otros colores en Tela Drill BECAMS</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {otherProducts.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectProduct(item)}
                className="group text-left bg-white rounded-2xl border border-zinc-100 hover:border-zinc-300 overflow-hidden transition-all shadow-xs hover:shadow-md"
              >
                <div className="aspect-[3/4] bg-zinc-100 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-3">
                  <p className="text-xs font-semibold text-zinc-900 line-clamp-1">{item.name}</p>
                  <div className="flex items-baseline gap-1.5 mt-1 tabular-nums">
                    <p className="text-xs font-bold text-[#641b1f]">{formatPEN(getSizePricing('28', 1).price)}</p>
                    <p className="text-[10px] font-semibold text-emerald-700">4+: S/ 35</p>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* Fullscreen Uncropped Image Lightbox (Tendido only) */}
      {isImageLightboxOpen && activeImageIndex === 1 && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Vista tendida completa de ${product.name}`}
          onClick={() => setIsImageLightboxOpen(false)}
          className="fixed inset-0 z-50 bg-zinc-950/95 backdrop-blur-sm flex flex-col justify-between p-4 sm:p-6"
        >
          {/* Top Header */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-between gap-4 text-white max-w-5xl w-full mx-auto"
          >
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold truncate">{product.name}</p>
              <p className="text-xs text-zinc-400">Vista tendida completa</p>
            </div>
            <button
              type="button"
              onClick={() => setIsImageLightboxOpen(false)}
              aria-label="Cerrar vista completa"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span className="hidden sm:inline">Cerrar</span>
            </button>
          </div>

          {/* Full Uncropped Image */}
          <div className="flex-1 min-h-0 flex items-center justify-center relative py-3 max-w-5xl w-full mx-auto">
            <img
              src={currentImage}
              alt={`${product.name} - vista tendida completa`}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full w-auto h-auto object-contain rounded-xl shadow-2xl select-none"
            />
          </div>
        </div>
      )}
    </div>
  );
}
