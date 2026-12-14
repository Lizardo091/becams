import React, { useState, useEffect } from 'react';
import { X, Star, ShoppingBag, Check, ShieldCheck } from 'lucide-react';
import { Product } from '../types';

interface ProductDetailModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: { name: string; class: string }) => void;
}

export default function ProductDetailModal({ product, isOpen, onClose, onAddToCart }: ProductDetailModalProps) {
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<{ name: string; class: string } | null>(null);
  const [quantity, setQuantity] = useState<number>(1);
  const [addedMessage, setAddedMessage] = useState<boolean>(false);

  // Reset local selection states when a new product is loaded
  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || '');
      setSelectedColor(product.colors[0] || null);
      setQuantity(1);
      setAddedMessage(false);
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    if (!selectedColor) return;
    onAddToCart(product, selectedSize, selectedColor);
    setAddedMessage(true);
    setTimeout(() => {
      setAddedMessage(false);
    }, 2000);
  };

  return (
    <div id="product-detail-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      {/* Modal Container */}
      <div 
        id="product-detail-modal-content"
        className="relative bg-white rounded-3xl overflow-hidden w-full max-w-4xl shadow-2xl animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          id="btn-close-detail-modal"
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-white/90 backdrop-blur-xs text-zinc-500 hover:text-zinc-900 rounded-full border border-zinc-100 hover:border-zinc-200 shadow-md transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left Column: Product Image */}
          <div className="relative aspect-[4/5] md:aspect-auto md:h-[550px] bg-zinc-50">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
            {product.tag && (
              <span className="absolute top-4 left-4 px-3 py-1 text-xs font-semibold rounded-full bg-zinc-900 text-white shadow-xs">
                {product.tag}
              </span>
            )}
          </div>

          {/* Right Column: Details & Actions */}
          <div className="p-6 sm:p-8 flex flex-col justify-between max-h-[90vh] md:max-h-[550px] overflow-y-auto">
            <div>
              {/* Category & Badge */}
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                {product.category}
              </span>
              
              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 mt-1 mb-2">
                {product.name}
              </h2>

              {/* Price & Rating */}
              <div className="flex flex-wrap items-center gap-4 mb-6">
                <span className="text-2xl font-bold text-zinc-900">
                  ${product.price.toFixed(2)}
                </span>
                
                <div className="h-4 w-px bg-zinc-200"></div>

                <div className="flex items-center gap-1.5">
                  <div className="flex items-center text-amber-400">
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                  <span className="text-sm text-zinc-700 font-semibold">{product.rating}</span>
                  <span className="text-xs text-zinc-400">({product.reviewsCount} opiniones)</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-zinc-600 text-sm leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Sizing Selector */}
              {product.sizes.length > 0 && product.sizes[0] !== 'Única' && (
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                      Talla Seleccionada: <span className="text-zinc-900 font-normal normal-case">{selectedSize}</span>
                    </span>
                    <button type="button" className="text-xs text-zinc-400 hover:text-zinc-900 underline">
                      Guía de tallas
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => (
                      <button
                        id={`btn-select-size-${size}`}
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`min-w-[44px] h-[44px] px-3 text-sm font-medium rounded-xl border flex items-center justify-center transition-all ${
                          selectedSize === size
                            ? 'bg-zinc-950 border-zinc-950 text-white shadow-xs'
                            : 'border-zinc-200 hover:border-zinc-400 text-zinc-800 bg-white'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {product.colors.length > 0 && (
                <div className="mb-6">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 block mb-2">
                    Color: <span className="text-zinc-900 font-normal normal-case">{selectedColor?.name}</span>
                  </span>
                  <div className="flex gap-3">
                    {product.colors.map((color) => (
                      <button
                        id={`btn-select-color-${color.name}`}
                        key={color.name}
                        type="button"
                        onClick={() => setSelectedColor(color)}
                        className={`w-9 h-9 rounded-full ${color.class} relative flex items-center justify-center transition-all ${
                          selectedColor?.name === color.name
                            ? 'ring-2 ring-offset-2 ring-zinc-950 scale-105'
                            : 'hover:scale-105'
                        }`}
                        title={color.name}
                      >
                        {selectedColor?.name === color.name && (
                          <Check className={`w-4 h-4 ${['Blanco', 'Blanco Hueso', 'Beige', 'Beige Arena', 'Azul Claro'].includes(color.name) ? 'text-zinc-900' : 'text-white'}`} />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* CTA Buy panel */}
            <div className="pt-4 border-t border-zinc-100 flex flex-col gap-3">
              <div className="flex items-center gap-3">
                {/* Quantity selector */}
                <div className="flex items-center border border-zinc-200 rounded-xl bg-zinc-50/50 p-1">
                  <button
                    id="btn-modal-quantity-minus"
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-zinc-600 transition-colors"
                  >
                    -
                  </button>
                  <span className="w-8 text-center text-sm font-semibold text-zinc-800">
                    {quantity}
                  </span>
                  <button
                    id="btn-modal-quantity-plus"
                    type="button"
                    onClick={() => setQuantity(quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white text-zinc-600 transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Add To Cart CTA */}
                <button
                  id="btn-modal-add-to-cart"
                  type="button"
                  onClick={handleAddToCart}
                  className="flex-1 h-11 bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition-all duration-200"
                >
                  <ShoppingBag className="w-4 h-4" />
                  Añadir al carrito - ${(product.price * quantity).toFixed(2)}
                </button>
              </div>

              {/* Inline alerts / assurances */}
              {addedMessage ? (
                <div className="text-emerald-600 text-xs font-semibold flex items-center justify-center gap-1.5 animate-bounce">
                  <Check className="w-4 h-4" /> ¡Agregado con éxito al carrito de compras!
                </div>
              ) : (
                <div className="text-zinc-400 text-xs flex items-center justify-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Garantía de devolución de 30 días
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
