import React from 'react';
import { Star, ShoppingBag, Eye, Heart } from 'lucide-react';
import { Product } from '../types';
import { formatPEN, getSizePricing } from '../data';

interface ProductCardProps {
  key?: string;
  product: Product;
  onViewDetails: (product: Product) => void;
  onAddToCart: (product: Product, size: string, color: { name: string; class: string }) => void;
  isFavorite?: boolean;
  onToggleFavorite?: (productId: string) => void;
}

export default function ProductCard({ product, onViewDetails, onAddToCart, isFavorite = false, onToggleFavorite }: ProductCardProps) {
  const getTagColor = (tag: string) => {
    switch (tag.toLowerCase()) {
      case 'nuevo':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'popular':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'premium':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'básico':
        return 'bg-zinc-50 text-zinc-600 border-zinc-200';
      case 'oferta':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'exclusivo':
        return 'bg-lime-50 text-lime-800 border-lime-200';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200';
    }
  };

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Quick add uses the first available size and color
    const defaultSize = product.sizes[0];
    const defaultColor = product.colors[0];
    onAddToCart(product, defaultSize, defaultColor);
  };

  return (
    <div 
      id={`product-card-${product.id}`}
      onClick={() => onViewDetails(product)}
      className="group bg-white rounded-2xl border border-zinc-100 overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 cursor-pointer flex flex-col h-full"
    >
      {/* Product Image Wrapper */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-50">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        
        {/* Floating Tag + Christmas Sale Badge */}
        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 pr-10">
          {product.tag && (
            <span className={`px-2.5 py-1 text-xs font-medium rounded-full border ${getTagColor(product.tag)}`}>
              {product.tag}
            </span>
          )}
          <span className="px-2.5 py-1 text-[11px] font-bold rounded-full bg-[#641b1f] text-white shadow-xs">
            Navidad
          </span>
        </div>

        {/* Favorite Button */}
        {onToggleFavorite && (
          <button
            id={`btn-favorite-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product.id);
            }}
            aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
            className={`absolute top-3 right-3 z-10 p-2 rounded-full border shadow-xs transition-all ${
              isFavorite
                ? 'bg-rose-500 border-rose-500 text-white'
                : 'bg-white/90 border-zinc-200 text-zinc-600 hover:text-zinc-950 hover:bg-white'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
          </button>
        )}

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <button
            id={`btn-quick-view-${product.id}`}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(product);
            }}
            className="p-3 bg-white text-zinc-900 rounded-full shadow-lg hover:bg-zinc-950 hover:text-white transition-colors duration-200"
            title="Ver detalles"
          >
            <Eye className="w-5 h-5" />
          </button>
          
          <button
            id={`btn-quick-add-${product.id}`}
            type="button"
            onClick={handleQuickAdd}
            className="p-3 bg-white text-zinc-900 rounded-full shadow-lg hover:bg-zinc-950 hover:text-white transition-colors duration-200"
            title="Agregar al carrito"
          >
            <ShoppingBag className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-1">
        <span className="text-xs text-zinc-400 font-medium uppercase tracking-wider mb-1">
          {product.category}
        </span>
        
        <h3 className="text-zinc-800 font-medium text-sm sm:text-base group-hover:text-zinc-950 transition-colors line-clamp-1">
          {product.name}
        </h3>

        <p className="text-xs text-zinc-500 mt-1 mb-2 line-clamp-2 leading-relaxed">
          {product.description}
        </p>

        {/* Rating */}
        <div className="flex items-center gap-1 mt-1 mb-2">
          <div className="flex items-center text-amber-400">
            <Star className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="text-xs text-zinc-600 font-medium">{product.rating}</span>
          <span className="text-xs text-zinc-400">({product.reviewsCount})</span>
        </div>

        {/* Price and Action */}
        <div className="mt-auto pt-2 border-t border-zinc-100 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-baseline gap-1.5 tabular-nums">
              <span className="text-[#641b1f] font-extrabold text-base sm:text-lg">
                {formatPEN(getSizePricing('28', 1).price)}
              </span>
              <span className="text-xs text-zinc-400 line-through">
                {formatPEN(getSizePricing('28', 1).originalPrice)}
              </span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md">
                4+ unid: S/ 35
              </span>
            </div>
            <span className="text-xs text-zinc-500 group-hover:text-zinc-900 font-medium group-hover:underline transition-colors shrink-0">
              Ver &rarr;
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 tabular-nums leading-snug">
            28–34: <strong className="text-zinc-800">S/ 37</strong> (4+: S/ 35) · 36–38: <strong className="text-zinc-800">S/ 40</strong> (4+: S/ 38)
          </p>
        </div>
      </div>
    </div>
  );
}
