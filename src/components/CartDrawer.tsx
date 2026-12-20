import React, { useEffect, useRef, useState } from 'react';
import { X, Check, ShoppingCart, Trash2 } from 'lucide-react';
import { CartItem } from '../types';
import { formatPEN, getSizePricing } from '../data';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  unselectedKeys: string[];
  lastAddedInfo: { key: string; timestamp: number } | null;
  onToggleSelectItem: (key: string) => void;
  onToggleSelectAll: () => void;
  onUpdateQuantity: (index: number, quantity: number) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
}

const SHORT_COLOR_MAP: Record<string, string> = {
  'Negro': 'Negro',
  'Blanco Hueso': 'Blanco',
  'Marrón Tierra': 'Marrón',
  'Gris Pizarra': 'Gris',
  'Beige Arena': 'Beige',
  'Verde Oliva': 'Verde',
};

const COLOR_ORDER = ['Negro', 'Blanco', 'Marrón', 'Gris', 'Beige', 'Verde'];

export const getShortColorName = (colorName: string): string =>
  SHORT_COLOR_MAP[colorName] || colorName.split(' ')[0] || colorName;

export const getItemModel = (item: CartItem): string => item.selectedModel || 'Clásico';

const MODEL_ORDER = ['Clásico', 'Semipitillo'];

export const sortCartItems = (items: CartItem[]): CartItem[] => {
  return items.slice().sort((a, b) => {
    const colorA = getShortColorName(a.selectedColor.name);
    const colorB = getShortColorName(b.selectedColor.name);
    const idxA = COLOR_ORDER.indexOf(colorA);
    const idxB = COLOR_ORDER.indexOf(colorB);

    if (idxA !== idxB) {
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return colorA.localeCompare(colorB);
    }

    const modelA = getItemModel(a);
    const modelB = getItemModel(b);
    if (modelA !== modelB) {
      const mIdxA = MODEL_ORDER.indexOf(modelA);
      const mIdxB = MODEL_ORDER.indexOf(modelB);
      if (mIdxA !== -1 && mIdxB !== -1) return mIdxA - mIdxB;
      return modelA.localeCompare(modelB);
    }

    const sizeA = Number(a.selectedSize);
    const sizeB = Number(b.selectedSize);
    if (!Number.isNaN(sizeA) && !Number.isNaN(sizeB)) {
      return sizeA - sizeB;
    }
    return a.selectedSize.localeCompare(b.selectedSize);
  });
};

export const getCartItemKey = (item: CartItem) =>
  `${item.product.id}__${getItemModel(item)}__${item.selectedSize}__${item.selectedColor.name}`;

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems,
  unselectedKeys,
  lastAddedInfo,
  onToggleSelectItem,
  onToggleSelectAll,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  const [highlightedKey, setHighlightedKey] = useState<string | null>(null);
  const desktopContainerRef = useRef<HTMLElement | null>(null);
  const mobileContainerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen || !lastAddedInfo) return;

    setHighlightedKey(lastAddedInfo.key);
    const highlightTimer = window.setTimeout(() => {
      setHighlightedKey((prev) => (prev === lastAddedInfo.key ? null : prev));
    }, 2200);

    const scrollTimer = window.setTimeout(() => {
      const containers = [desktopContainerRef.current, mobileContainerRef.current];
      containers.forEach((asideEl) => {
        if (!asideEl || asideEl.offsetParent === null) return;
        const scrollContainer = asideEl.querySelector('[data-cart-scroll="true"]') as HTMLElement | null;
        if (!scrollContainer) return;

        const targetEl = Array.from(scrollContainer.querySelectorAll('[data-cart-key]')).find(
          (node) => node.getAttribute('data-cart-key') === lastAddedInfo.key
        ) as HTMLElement | undefined;

        if (targetEl) {
          const containerRect = scrollContainer.getBoundingClientRect();
          const targetRect = targetEl.getBoundingClientRect();
          const relativeTop = targetRect.top - containerRect.top + scrollContainer.scrollTop;
          const centeredTop = Math.max(
            0,
            relativeTop - scrollContainer.clientHeight / 2 + targetRect.height / 2
          );
          scrollContainer.scrollTo({ top: centeredTop, behavior: 'smooth' });
        }
      });
    }, 60);

    return () => {
      window.clearTimeout(highlightTimer);
      window.clearTimeout(scrollTimer);
    };
  }, [isOpen, lastAddedInfo]);

  if (!isOpen) return null;

  const selectedItems = cartItems.filter((item) => !unselectedKeys.includes(getCartItemKey(item)));
  const selectedTotalQty = selectedItems.reduce((acc, item) => acc + item.quantity, 0);
  const totalQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length;
  const pricingUnits = Math.max(1, selectedTotalQty);
  const isBulkApplied = selectedTotalQty >= 4;

  const subtotal = selectedItems.reduce(
    (acc, item) => acc + getSizePricing(item.selectedSize, pricingUnits).price * item.quantity,
    0
  );

  // Count entries per color for subtle group header badges
  const colorEntryCounts = new Map<string, number>();
  cartItems.forEach((item) => {
    const c = getShortColorName(item.selectedColor.name);
    colorEntryCounts.set(c, (colorEntryCounts.get(c) || 0) + 1);
  });

  const renderPanelContent = () => (
    <>
      {/* Top Summary Header Block */}
      <div className="p-3.5 border-b border-zinc-100 space-y-2.5 shrink-0 bg-white">
        <div className="flex items-center justify-between gap-1.5">
          {/* Maroon Subtotal Header Pill */}
          <div className="flex-1 bg-[#641b1f] text-white rounded-lg py-2 px-3 flex items-center justify-center gap-2 shadow-xs">
            <div className="relative flex items-center">
              <ShoppingCart className="w-4 h-4 stroke-[2.2]" />
              {totalQty > 0 && (
                <span className="ml-1 text-[11px] font-extrabold bg-white text-[#641b1f] px-1.5 rounded-full leading-tight tabular-nums">
                  {selectedTotalQty}
                </span>
              )}
            </div>
            <span className="text-xs font-bold tracking-wide">Subtotal</span>
          </div>

          <button
            id="btn-close-cart"
            type="button"
            onClick={onClose}
            aria-label="Ocultar carrito lateral"
            title="Ocultar carrito"
            className="p-1.5 text-zinc-400 hover:text-zinc-950 rounded-lg hover:bg-zinc-100 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Large Centered Subtotal */}
        <div className="text-center pb-0.5 space-y-1">
          <span className="text-2xl font-extrabold text-zinc-950 tabular-nums block">
            {formatPEN(subtotal)}
          </span>
          {selectedTotalQty > 0 && (
            <p
              className={`text-[11px] font-semibold px-2 py-1 rounded-md tabular-nums ${
                isBulkApplied
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border border-amber-200'
              }`}
            >
              {isBulkApplied
                ? `Precio 4+ unid aplicado (-S/ 2.00 c/u)`
                : `Agrega ${4 - selectedTotalQty} más para bajar S/ 2.00 c/u`}
            </p>
          )}
        </div>

        {/* Primary & Secondary Action Buttons */}
        {cartItems.length > 0 && (
          <div className="space-y-2 pt-0.5">
            <button
              id="btn-cart-checkout"
              type="button"
              disabled={selectedItems.length === 0}
              onClick={onCheckout}
              className="w-full py-2.5 px-4 rounded-full bg-[#641b1f] hover:bg-[#501417] disabled:bg-zinc-300 disabled:cursor-not-allowed text-white font-bold text-xs shadow-xs transition-colors tabular-nums"
            >
              Hacer pedido ({selectedTotalQty})
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 px-4 rounded-full bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-300 font-semibold text-xs transition-colors lg:hidden"
            >
              Seguir explorando
            </button>
          </div>
        )}
      </div>

      {/* Select All Row */}
      {cartItems.length > 0 && (
        <div className="px-4 py-2.5 border-b border-zinc-100 flex items-center justify-between bg-zinc-50/70 shrink-0">
          <button
            id="btn-cart-select-all"
            type="button"
            onClick={onToggleSelectAll}
            className="flex items-center gap-2 text-xs font-semibold text-zinc-800 hover:text-zinc-950"
          >
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors ${
                allSelected
                  ? 'bg-zinc-950 border-zinc-950 text-white'
                  : 'bg-white border-zinc-300 text-transparent'
              }`}
            >
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
            <span>Seleccionar todo ({cartItems.length})</span>
          </button>
        </div>
      )}

      {/* Scrollable Vertical Items Stack (Sorted by Color & Ascending Size) */}
      <div data-cart-scroll="true" className="flex-1 overflow-y-auto p-3.5 space-y-4">
        {cartItems.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-4">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
              <ShoppingCart className="w-5 h-5 text-zinc-400" />
            </div>
            <h3 className="text-zinc-900 font-semibold mb-1 text-sm">Tu carrito está vacío</h3>
            <p className="text-zinc-500 text-xs mb-4 leading-relaxed">
              Agrega pantalones drill BECAMS para verlos acumulados aquí.
            </p>
          </div>
        ) : (
          cartItems.map((item, index) => {
            const itemKey = getCartItemKey(item);
            const isSelected = !unselectedKeys.includes(itemKey);
            const shortColor = getShortColorName(item.selectedColor.name);
            const prevShortColor =
              index > 0 ? getShortColorName(cartItems[index - 1].selectedColor.name) : null;
            const showColorHeader = shortColor !== prevShortColor;
            const colorGroupCount = colorEntryCounts.get(shortColor) || 1;
            const isHighlighted = highlightedKey === itemKey;

            return (
              <React.Fragment key={itemKey}>
                {showColorHeader && (
                  <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-zinc-100 border border-zinc-200/80">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full shrink-0 ${item.selectedColor.class}`} />
                      <span className="text-xs font-extrabold uppercase tracking-wider text-zinc-900">
                        {shortColor}
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-500 tabular-nums">
                      {colorGroupCount} {colorGroupCount === 1 ? 'opción' : 'opciones'}
                    </span>
                  </div>
                )}

                <div
                  id={`cart-item-${index}`}
                  data-cart-key={itemKey}
                  className={`flex flex-col items-center pb-4 border-b border-zinc-100 last:border-b-0 transition-all duration-300 ${
                    isSelected ? 'opacity-100' : 'opacity-55'
                  } ${
                    isHighlighted
                      ? 'ring-2 ring-[#641b1f] bg-rose-50/40 rounded-2xl p-2 -mx-1'
                      : ''
                  }`}
                >
                  {isHighlighted && (
                    <span className="mb-1.5 px-2.5 py-0.5 rounded-full bg-[#641b1f] text-white text-[10px] font-bold uppercase tracking-wider">
                      Último agregado
                    </span>
                  )}

                  {/* Vertical Photo Card with Selection Checkbox & Prominent Size Tag */}
                  <div className="relative w-full max-w-[168px] aspect-[3/4] rounded-xl overflow-hidden bg-zinc-100 border border-zinc-200/70 shadow-xs">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />

                    {/* Top-Left Checkmark Toggle */}
                    <button
                      type="button"
                      onClick={() => onToggleSelectItem(itemKey)}
                      aria-label={isSelected ? 'Deseleccionar prenda' : 'Seleccionar prenda'}
                      className={`absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center border shadow-sm transition-colors ${
                        isSelected
                          ? 'bg-zinc-950 border-zinc-950 text-white'
                          : 'bg-white/90 border-zinc-300 text-transparent hover:border-zinc-500'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </button>

                    {/* Top-Right Remove Button */}
                    <button
                      id={`btn-cart-item-delete-${index}`}
                      type="button"
                      onClick={() => onRemoveItem(index)}
                      aria-label="Eliminar prenda"
                      title="Eliminar del carrito"
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-white/90 hover:bg-rose-50 text-zinc-500 hover:text-rose-600 border border-zinc-200 flex items-center justify-center shadow-sm transition-colors"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>

                    {/* Prominent Bottom Size Pill */}
                    <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-zinc-950/90 backdrop-blur-xs text-white text-[11px] font-extrabold tracking-wide whitespace-nowrap shadow-md border border-white/20 tabular-nums">
                      Talla {item.selectedSize} · {getItemModel(item)}
                    </div>
                  </div>

                  {/* Highlighted Size, Model & Color Line */}
                  <div className="mt-2.5 flex flex-wrap items-center justify-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-zinc-950 text-white text-xs font-extrabold tracking-wide tabular-nums">
                      Talla {item.selectedSize}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-[11px] font-bold border ${
                        getItemModel(item) === 'Semipitillo'
                          ? 'bg-[#641b1f]/10 text-[#641b1f] border-[#641b1f]/25'
                          : 'bg-zinc-100 text-zinc-800 border-zinc-300'
                      }`}
                    >
                      {getItemModel(item)}
                    </span>
                    <span className="text-xs font-semibold text-zinc-600">
                      {shortColor}
                    </span>
                  </div>

                  {/* Price (Volume Tier + Original) */}
                  {(() => {
                    const effectiveUnits = isSelected ? pricingUnits : 1;
                    const { price: unitPrice, originalPrice } = getSizePricing(item.selectedSize, effectiveUnits);
                    return (
                      <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
                        <span className="text-sm font-extrabold text-[#641b1f]">
                          {formatPEN(unitPrice * item.quantity)}
                        </span>
                        <span className="text-[11px] text-zinc-400 line-through">
                          {formatPEN(originalPrice * item.quantity)}
                        </span>
                      </div>
                    );
                  })()}

                  {/* Quantity Select Dropdown */}
                  <div className="mt-1.5">
                    <select
                      aria-label={`Cantidad de ${item.product.name} talla ${item.selectedSize}`}
                      value={item.quantity}
                      onChange={(e) => onUpdateQuantity(index, Number(e.target.value))}
                      className="h-8 min-w-[74px] px-3 text-xs font-semibold text-zinc-800 bg-white border border-zinc-300 rounded-md focus:outline-none focus:ring-1 focus:ring-zinc-950 cursor-pointer tabular-nums"
                    >
                      <option value={0}>0 (Eliminar)</option>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((qty) => (
                        <option key={qty} value={qty}>
                          {qty}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Desktop Docked Sidebar (non-blocking, part of page layout like Temu) */}
      <aside
        ref={desktopContainerRef}
        id="cart-drawer-container"
        aria-label="Carrito lateral de compras"
        className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:w-[260px] xl:w-[288px] shrink-0 bg-white border-l border-zinc-200 z-40"
      >
        {renderPanelContent()}
      </aside>

      {/* Mobile / Tablet Slide-over Drawer (< lg) */}
      <div
        id="cart-drawer-overlay"
        className="lg:hidden fixed inset-0 z-50 overflow-hidden bg-black/45 backdrop-blur-xs flex justify-end"
        onClick={onClose}
      >
        <aside
          ref={mobileContainerRef}
          aria-label="Carrito lateral de compras móvil"
          className="w-full max-w-[290px] bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300 border-l border-zinc-200"
          onClick={(e) => e.stopPropagation()}
        >
          {renderPanelContent()}
        </aside>
      </div>
    </>
  );
}
