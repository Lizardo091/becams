import React, { useState, useMemo } from 'react';
import {
  X,
  CheckCircle,
  MessageCircle,
  Truck,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  User,
  Phone,
  FileText,
  IdCard,
} from 'lucide-react';
import { CartItem, ShippingDetails } from '../types';
import { formatPEN, getSizePricing } from '../data';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onClearCart: () => void;
}

const WHATSAPP_NUMBER = '51922421401';

const SHIPPING_AGENCIES = [
  { id: 'Shalom', label: 'Shalom' },
  { id: 'Olva Courier', label: 'Olva Courier' },
  { id: 'Marvisur', label: 'Marvisur' },
  { id: 'Flores', label: 'Flores' },
  { id: 'Otra', label: 'Otra agencia' },
] as const;

function getTodayTicketCode(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yy = String(now.getFullYear()).slice(-2);
  return `#BCM-${dd}-${mm}-${yy}`;
}

export default function CheckoutModal({ isOpen, onClose, cartItems, onClearCart }: CheckoutModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<ShippingDetails>({
    fullName: '',
    dni: '',
    phone: '',
    shippingAgency: 'Shalom',
    customAgency: '',
    destination: '',
    notes: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ShippingDetails, string>>>({});
  const [ticketCode, setTicketCode] = useState<string>(() => getTodayTicketCode());
  const [copiedMessage, setCopiedMessage] = useState(false);

  const totalQty = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const pricingUnits = Math.max(1, totalQty);
  const isBulkApplied = totalQty >= 4;
  const total = cartItems.reduce(
    (acc, item) => acc + getSizePricing(item.selectedSize, pricingUnits).price * item.quantity,
    0
  );

  const agencyDisplay =
    formData.shippingAgency === 'Otra'
      ? formData.customAgency.trim() || 'Otra agencia'
      : formData.shippingAgency;

  const groupedOrders = useMemo(() => {
    const shortColorMap: Record<string, string> = {
      'Negro': 'Negro',
      'Blanco Hueso': 'Blanco',
      'Marrón Tierra': 'Marrón',
      'Gris Pizarra': 'Gris',
      'Beige Arena': 'Beige',
      'Verde Oliva': 'Verde',
    };

    const colorOrder = ['Negro', 'Blanco', 'Marrón', 'Gris', 'Beige', 'Verde'];

    const getShortColor = (colorName: string) =>
      shortColorMap[colorName] || colorName.split(' ')[0] || colorName;

    const modelOrder = ['Clásico', 'Semipitillo'];
    const getModel = (item: CartItem) => item.selectedModel || 'Clásico';

    const groupedByColor = new Map<string, { colorClass: string; items: CartItem[] }>();
    cartItems.forEach((item) => {
      const shortColor = getShortColor(item.selectedColor.name);
      const group = groupedByColor.get(shortColor) || {
        colorClass: item.selectedColor.class,
        items: [],
      };
      const itemModel = getModel(item);
      const sameIdx = group.items.findIndex(
        (i) => i.selectedSize === item.selectedSize && getModel(i) === itemModel
      );
      if (sameIdx > -1) {
        group.items[sameIdx] = {
          ...group.items[sameIdx],
          quantity: group.items[sameIdx].quantity + item.quantity,
        };
      } else {
        group.items.push({ ...item, selectedModel: item.selectedModel || 'Clásico' });
      }
      groupedByColor.set(shortColor, group);
    });

    const sortedColors = Array.from(groupedByColor.keys()).sort((a, b) => {
      const idxA = colorOrder.indexOf(a);
      const idxB = colorOrder.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    return sortedColors.map((color) => {
      const group = groupedByColor.get(color)!;
      const sortedItems = group.items.slice().sort((a, b) => {
        const modelA = getModel(a);
        const modelB = getModel(b);
        if (modelA !== modelB) {
          const mIdxA = modelOrder.indexOf(modelA);
          const mIdxB = modelOrder.indexOf(modelB);
          if (mIdxA !== -1 && mIdxB !== -1) return mIdxA - mIdxB;
          return modelA.localeCompare(modelB);
        }
        const numA = Number(a.selectedSize);
        const numB = Number(b.selectedSize);
        if (!Number.isNaN(numA) && !Number.isNaN(numB)) return numA - numB;
        return a.selectedSize.localeCompare(b.selectedSize);
      });
      return {
        color,
        colorClass: group.colorClass,
        items: sortedItems,
      };
    });
  }, [cartItems]);

  const whatsappMessage = useMemo(() => {
    const colorHeartMap: Record<string, string> = {
      'Negro': '🖤',
      'Blanco': '🤍',
      'Marrón': '🤎',
      'Gris': '🩶',
      'Beige': '🤍',
      'Verde': '💚',
    };

    const productLines = groupedOrders
      .map(({ color, items }) => {
        const sizeLines = items
          .map(
            (item) =>
              `  - ${item.quantity}x Talla ${item.selectedSize} · ${item.selectedModel || 'Clásico'} – ${formatPEN(
                getSizePricing(item.selectedSize, pricingUnits).price * item.quantity
              )}`
          )
          .join('\n');

        const heartIcon = colorHeartMap[color] || '🤍';
        return `${heartIcon} *${color}:*\n${sizeLines}`;
      })
      .join('\n');

    const tierLabel = isBulkApplied ? 'Precio 4+ unid (-S/ 2 c/u)' : 'Precio 1–3 unid';

    const lines = [
      `✨ *NUEVO PEDIDO ${ticketCode}* 👖📦`,
      '',
      '*📍 Datos de Envío:*',
      `• *Cliente:* ${formData.fullName.trim() || 'Por confirmar'}`,
      `• *DNI:* ${formData.dni.trim() || 'Por confirmar'}`,
      ...(formData.phone.trim() ? [`• *Celular:* ${formData.phone.trim()}`] : []),
      `• *Agencia:* ${agencyDisplay}`,
      `• *Destino:* ${formData.destination.trim() || 'Por confirmar'}`,
      ...(formData.notes.trim() ? [`• *Referencia:* ${formData.notes.trim()}`] : []),
      '',
      `*🧵 Pantalones (Drill · ${tierLabel}):*`,
      productLines,
      '',
      ...(isBulkApplied ? [`🎁 *Descuento 4+ unidades:* -S/ 2.00 por pantalón aplicado`] : []),
      `💰 *Total a pagar (${totalQty} unid):* ${formatPEN(total)}`,
    ];

    return lines.join('\n');
  }, [groupedOrders, ticketCode, formData.fullName, formData.dni, formData.phone, formData.destination, formData.notes, agencyDisplay, total, totalQty, pricingUnits, isBulkApplied]);

  if (!isOpen) return null;

  const whatsappUrl = `https://api.whatsapp.com/send/?phone=${WHATSAPP_NUMBER}&text=${encodeURIComponent(whatsappMessage)}`;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    let formattedValue = value;
    if (name === 'phone') {
      formattedValue = value.replace(/[^\d+\s-]/g, '').slice(0, 15);
    } else if (name === 'dni') {
      formattedValue = value.replace(/\D/g, '').slice(0, 15);
    }

    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    if (formErrors[name as keyof ShippingDetails]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSelectAgency = (agencyId: string) => {
    setFormData((prev) => ({ ...prev, shippingAgency: agencyId }));
    if (formErrors.shippingAgency || formErrors.customAgency) {
      setFormErrors((prev) => ({ ...prev, shippingAgency: '', customAgency: '' }));
    }
  };

  const validateForm = () => {
    const errors: Partial<Record<keyof ShippingDetails, string>> = {};
    if (!formData.fullName.trim()) {
      errors.fullName = 'Ingresa el nombre completo del destinatario';
    }
    if (!formData.dni.trim()) {
      errors.dni = 'Ingresa el número de DNI';
    } else if (!/^\d{8,15}$/.test(formData.dni.trim())) {
      errors.dni = 'El DNI debe tener entre 8 y 15 dígitos';
    }
    if (formData.shippingAgency === 'Otra' && !formData.customAgency.trim()) {
      errors.customAgency = 'Especifica el nombre de la agencia de envío';
    }
    if (!formData.destination.trim()) {
      errors.destination = 'Indica la sede de la agencia o destino de envío';
    }
    if (formData.phone.trim() && formData.phone.replace(/\D/g, '').length < 7) {
      errors.phone = 'Ingresa un número de celular válido';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleGenerateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setTicketCode(getTodayTicketCode());
    setCopiedMessage(false);
    setStep(2);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      setCopiedMessage(false);
    }
  };

  const handleFinishAndClear = () => {
    onClearCart();
    setStep(1);
    setFormData({
      fullName: '',
      dni: '',
      phone: '',
      shippingAgency: 'Shalom',
      customAgency: '',
      destination: '',
      notes: '',
    });
    setCopiedMessage(false);
    onClose();
  };

  return (
    <div
      id="checkout-modal-overlay"
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        id="checkout-modal-content"
        className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            {step === 1 ? (
              <>
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-zinc-950 leading-tight">
                    Finalizar Pedido por WhatsApp
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Sin pagos con tarjeta · Coordinación directa con asesor BECAMS
                  </p>
                </div>
              </>
            ) : (
              <>
                <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-zinc-950 leading-tight">
                    Ticket {ticketCode} Listo
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Envía este detalle a nuestro WhatsApp para confirmar tu despacho
                  </p>
                </div>
              </>
            )}
          </div>

          <button
            id="btn-close-checkout"
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-1.5 text-zinc-400 hover:text-zinc-950 rounded-lg hover:bg-zinc-50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          {cartItems.length === 0 ? (
            <div className="text-center py-10 space-y-4">
              <p className="text-sm font-semibold text-zinc-700">
                No hay productos seleccionados en tu carrito.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-zinc-950 text-white text-xs font-bold"
              >
                Volver a la tienda
              </button>
            </div>
          ) : step === 1 ? (
            <form id="checkout-form" onSubmit={handleGenerateOrder} className="space-y-5">
              {/* Order Summary Strip */}
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-200/80 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
                    Ticket del día · {ticketCode}
                  </p>
                  <p className="text-sm font-bold text-zinc-900 tabular-nums">
                    {totalQty} {totalQty === 1 ? 'pantalón drill' : 'pantalones drill'} seleccionado{totalQty === 1 ? '' : 's'}
                  </p>
                  <p className={`text-[11px] font-semibold mt-0.5 ${isBulkApplied ? 'text-emerald-700' : 'text-zinc-500'}`}>
                    {isBulkApplied
                      ? 'Precio 4+ unid aplicado (-S/ 2.00 en cada pantalón)'
                      : 'Tarifa 1–3 unid · desde 4 unid baja S/ 2.00 c/u'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold text-zinc-500">
                    Total en prendas
                  </p>
                  <p className="text-lg font-extrabold text-[#641b1f] tabular-nums">
                    {formatPEN(total)}
                  </p>
                </div>
              </div>

              {/* Section: Datos de Envío */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-zinc-500 uppercase tracking-widest border-b border-zinc-100 pb-1.5">
                  Datos de Envío
                </h3>

                {/* Cliente */}
                <div>
                  <label htmlFor="input-fullname" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Cliente (Nombre completo) *
                  </label>
                  <div className="relative">
                    <input
                      id="input-fullname"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Ej. Juan Pérez"
                      className={`w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.fullName ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    <User className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  </div>
                  {formErrors.fullName && <p className="text-red-500 text-[11px] mt-1">{formErrors.fullName}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* DNI */}
                  <div>
                    <label htmlFor="input-dni" className="block text-xs font-semibold text-zinc-700 mb-1">
                      DNI *
                    </label>
                    <div className="relative">
                      <input
                        id="input-dni"
                        type="text"
                        inputMode="numeric"
                        name="dni"
                        maxLength={15}
                        value={formData.dni}
                        onChange={handleInputChange}
                        placeholder="Ej. 74125896"
                        className={`w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all tabular-nums ${
                          formErrors.dni ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      <IdCard className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                    </div>
                    {formErrors.dni && <p className="text-red-500 text-[11px] mt-1">{formErrors.dni}</p>}
                  </div>

                  {/* Celular / WhatsApp del cliente */}
                  <div>
                    <label htmlFor="input-phone" className="block text-xs font-semibold text-zinc-700 mb-1">
                      Celular / WhatsApp (opcional)
                    </label>
                    <div className="relative">
                      <input
                        id="input-phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleInputChange}
                        placeholder="Ej. 922421401"
                        className={`w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                          formErrors.phone ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      <Phone className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                    </div>
                    {formErrors.phone && <p className="text-red-500 text-[11px] mt-1">{formErrors.phone}</p>}
                  </div>
                </div>

                {/* Agencia de Envío */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-2">
                    Agencia de Envío *
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {SHIPPING_AGENCIES.map((agency) => {
                      const isSelected = formData.shippingAgency === agency.id;
                      return (
                        <button
                          key={agency.id}
                          type="button"
                          onClick={() => handleSelectAgency(agency.id)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-semibold transition-all text-left ${
                            isSelected
                              ? 'bg-zinc-950 border-zinc-950 text-white shadow-xs'
                              : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
                          }`}
                        >
                          <Truck className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-emerald-400' : 'text-zinc-400'}`} />
                          <span>{agency.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {formData.shippingAgency === 'Otra' && (
                    <div className="mt-2.5">
                      <input
                        id="input-custom-agency"
                        type="text"
                        name="customAgency"
                        value={formData.customAgency}
                        onChange={handleInputChange}
                        placeholder="Escribe el nombre de tu agencia de envío"
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                          formErrors.customAgency ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      {formErrors.customAgency && (
                        <p className="text-red-500 text-[11px] mt-1">{formErrors.customAgency}</p>
                      )}
                    </div>
                  )}
                </div>

                {/* Destino / Sede */}
                <div>
                  <label htmlFor="input-destination" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Destino o Sede de Agencia *
                  </label>
                  <div className="relative">
                    <input
                      id="input-destination"
                      type="text"
                      name="destination"
                      value={formData.destination}
                      onChange={handleInputChange}
                      placeholder="Ej. Sede San Juan de Lurigancho / Arequipa Centro"
                      className={`w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.destination ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    <MapPin className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  </div>
                  {formErrors.destination && <p className="text-red-500 text-[11px] mt-1">{formErrors.destination}</p>}
                </div>

                {/* Nota adicional */}
                <div>
                  <label htmlFor="input-notes" className="block text-xs font-semibold text-zinc-700 mb-1">
                    Referencia o nota adicional (opcional)
                  </label>
                  <div className="relative">
                    <input
                      id="input-notes"
                      type="text"
                      name="notes"
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Ej. Horario de tarde, dejar en recepción, etc."
                      className="w-full pl-9 pr-4 py-2.5 text-sm rounded-xl border border-zinc-200 bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all"
                    />
                    <FileText className="w-4 h-4 text-zinc-400 absolute left-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Submit CTA */}
              <div className="pt-1 flex flex-col gap-2.5">
                <button
                  id="btn-generate-whatsapp-order"
                  type="submit"
                  className="w-full h-12 bg-[#641b1f] hover:bg-[#501417] text-white font-bold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4.5 h-4.5" />
                  Confirmar Datos y Continuar a WhatsApp
                </button>
                <p className="text-[11px] text-center text-zinc-500">
                  No se realizará ningún cobro en línea. Coordinarás el pago y envío directamente por WhatsApp.
                </p>
              </div>
            </form>
          ) : (
            /* STEP 2: Ready to Send via WhatsApp */
            <div className="space-y-5 py-2">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-emerald-950">
                  <p className="font-bold">¡Tu ticket {ticketCode} está listo!</p>
                  <p className="text-emerald-800 text-xs mt-0.5">
                    Haz clic en el botón verde para abrir WhatsApp con todo el detalle de tu pedido cargado y enviarlo a nuestro equipo.
                  </p>
                </div>
              </div>

              {/* Clean Visual Order Receipt Card */}
              <div className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2.5">
                  <div>
                    <span className="text-xs font-bold text-zinc-950 block">Resumen del Pedido {ticketCode}</span>
                    <span className="text-[11px] text-zinc-500">Se enviará organizado a nuestro WhatsApp</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyMessage}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-zinc-200 hover:border-zinc-400 text-[11px] font-semibold text-zinc-700 transition-colors"
                  >
                    {copiedMessage ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ¡Copiado!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar detalle
                      </>
                    )}
                  </button>
                </div>

                {/* Shipping Details Grid */}
                <div className="bg-white rounded-xl border border-zinc-200/80 p-3.5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <div>
                    <span className="text-zinc-400 block text-[11px]">Cliente</span>
                    <span className="font-semibold text-zinc-900">{formData.fullName}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px]">DNI</span>
                    <span className="font-semibold text-zinc-900 tabular-nums">{formData.dni}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400 block text-[11px]">Agencia de envío</span>
                    <span className="font-semibold text-zinc-900">{agencyDisplay}</span>
                  </div>
                  {formData.phone.trim() && (
                    <div>
                      <span className="text-zinc-400 block text-[11px]">Celular</span>
                      <span className="font-semibold text-zinc-900 tabular-nums">{formData.phone}</span>
                    </div>
                  )}
                  <div className="sm:col-span-2">
                    <span className="text-zinc-400 block text-[11px]">Destino / Sede</span>
                    <span className="font-semibold text-zinc-900">{formData.destination}</span>
                  </div>
                  {formData.notes.trim() && (
                    <div className="sm:col-span-2">
                      <span className="text-zinc-400 block text-[11px]">Referencia</span>
                      <span className="font-semibold text-zinc-900">{formData.notes}</span>
                    </div>
                  )}
                </div>

                {/* Grouped Items List */}
                <div className="bg-white rounded-xl border border-zinc-200/80 p-3.5 space-y-3">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                    Pantalones Drill seleccionados
                  </p>
                  <div className="space-y-3 divide-y divide-zinc-100">
                    {groupedOrders.map(({ color, colorClass, items }) => (
                      <div key={color} className="pt-2.5 first:pt-0 space-y-1.5">
                        <div className="flex items-center gap-2">
                          <span className={`w-3 h-3 rounded-full shrink-0 ${colorClass}`} />
                          <span className="text-xs font-bold text-zinc-900">{color}</span>
                        </div>
                        <div className="pl-5 space-y-1">
                          {items.map((item) => {
                            const model = item.selectedModel || 'Clásico';
                            return (
                              <div
                                key={`${color}-${model}-${item.selectedSize}`}
                                className="flex items-center justify-between text-xs text-zinc-600 tabular-nums gap-2"
                              >
                                <span className="flex items-center gap-1.5 flex-wrap">
                                  <span>
                                    {item.quantity}x Talla <strong className="text-zinc-900">{item.selectedSize}</strong>
                                  </span>
                                  <span
                                    className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                      model === 'Semipitillo'
                                        ? 'bg-[#641b1f]/10 text-[#641b1f] border-[#641b1f]/20'
                                        : 'bg-zinc-100 text-zinc-700 border-zinc-200'
                                    }`}
                                  >
                                    {model}
                                  </span>
                                </span>
                                <span className="font-semibold text-zinc-900 shrink-0">
                                  {formatPEN(getSizePricing(item.selectedSize, pricingUnits).price * item.quantity)}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-zinc-200 text-xs tabular-nums space-y-1">
                    {isBulkApplied && (
                      <div className="flex justify-between text-[11px] font-semibold text-emerald-700">
                        <span>Tarifa 4+ unidades ({totalQty} unid)</span>
                        <span>-S/ 2.00 c/u aplicado</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm font-extrabold text-[#641b1f]">
                      <span>Total a pagar</span>
                      <span>{formatPEN(total)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Primary WhatsApp Anchor + Secondary Actions */}
              <div className="space-y-2.5">
                <a
                  id="btn-send-whatsapp"
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 bg-[#25D366] hover:bg-[#1fb857] text-zinc-950 font-extrabold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-5 h-5" />
                  Enviar Pedido por WhatsApp
                  <ExternalLink className="w-4 h-4" />
                </a>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="h-10 rounded-xl border border-zinc-200 hover:border-zinc-400 bg-white text-zinc-700 text-xs font-semibold transition-colors"
                  >
                    Editar datos de envío
                  </button>
                  <button
                    id="btn-finish-checkout"
                    type="button"
                    onClick={handleFinishAndClear}
                    className="h-10 rounded-xl bg-zinc-950 hover:bg-zinc-800 text-white text-xs font-bold transition-colors"
                  >
                    Finalizar y vaciar carrito
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
