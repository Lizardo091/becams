import React, { useState } from 'react';
import { X, ShieldCheck, CheckCircle, CreditCard, Sparkles } from 'lucide-react';
import { CartItem, ShippingDetails } from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onClearCart: () => void;
}

export default function CheckoutModal({ isOpen, onClose, cartItems, onClearCart }: CheckoutModalProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<ShippingDetails>({
    fullName: '',
    email: '',
    address: '',
    city: '',
    zipCode: '',
    phone: '',
    cardNumber: '',
    cardExpiry: '',
    cardCvc: '',
  });

  const [formErrors, setFormErrors] = useState<Partial<Record<keyof ShippingDetails, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingCost = subtotal >= 75 ? 0 : 5.99;
  const total = subtotal + shippingCost;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    
    // Formatting for credit card or expiry dates
    let formattedValue = value;
    if (name === 'cardNumber') {
      formattedValue = value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim().substring(0, 19);
    } else if (name === 'cardExpiry') {
      formattedValue = value.replace(/\//g, '').replace(/(\d{2})/g, '$1/').trim().substring(0, 5);
      if (formattedValue.endsWith('/')) {
        formattedValue = formattedValue.slice(0, -1);
      }
    } else if (name === 'cardCvc') {
      formattedValue = value.replace(/\D/g, '').substring(0, 3);
    } else if (name === 'phone') {
      formattedValue = value.replace(/\D/g, '').substring(0, 10);
    } else if (name === 'zipCode') {
      formattedValue = value.replace(/\D/g, '').substring(0, 5);
    }

    setFormData((prev) => ({ ...prev, [name]: formattedValue }));
    // Clear error
    if (formErrors[name as keyof ShippingDetails]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors: Partial<Record<keyof ShippingDetails, string>> = {};
    if (!formData.fullName.trim()) errors.fullName = 'El nombre completo es obligatorio';
    if (!formData.email.trim()) {
      errors.email = 'El correo electrónico es obligatorio';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'El formato del correo es inválido';
    }
    if (!formData.address.trim()) errors.address = 'La dirección es obligatoria';
    if (!formData.city.trim()) errors.city = 'La ciudad es obligatoria';
    if (!formData.zipCode.trim() || formData.zipCode.length < 5) {
      errors.zipCode = 'Código postal inválido (5 dígitos)';
    }
    if (!formData.phone.trim() || formData.phone.length < 8) {
      errors.phone = 'Teléfono inválido (mínimo 8 dígitos)';
    }

    // Payment fields
    if (!formData.cardNumber?.trim() || formData.cardNumber.replace(/\s/g, '').length < 16) {
      errors.cardNumber = 'Número de tarjeta inválido (16 dígitos)';
    }
    if (!formData.cardExpiry?.trim() || !/^\d{2}\/\d{2}$/.test(formData.cardExpiry)) {
      errors.cardExpiry = 'Vencimiento inválido (MM/AA)';
    }
    if (!formData.cardCvc?.trim() || formData.cardCvc.length < 3) {
      errors.cardCvc = 'CVC inválido (3 dígitos)';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    // Simulate API call to process order
    setTimeout(() => {
      const generatedCode = `PEDIDO-${Math.floor(100000 + Math.random() * 900000)}`;
      setOrderNumber(generatedCode);
      setIsSubmitting(false);
      setStep(2);
    }, 1500);
  };

  const handleFinish = () => {
    onClearCart();
    setStep(1);
    setFormData({
      fullName: '',
      email: '',
      address: '',
      city: '',
      zipCode: '',
      phone: '',
      cardNumber: '',
      cardExpiry: '',
      cardCvc: '',
    });
    onClose();
  };

  return (
    <div id="checkout-modal-overlay" className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 sm:p-6">
      {/* Modal Container */}
      <div 
        id="checkout-modal-content"
        className="bg-white rounded-3xl overflow-hidden w-full max-w-2xl shadow-2xl animate-in fade-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="p-5 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="text-lg font-bold text-zinc-950 flex items-center gap-2">
            {step === 1 ? (
              <>
                <CreditCard className="w-5 h-5 text-zinc-900" />
                Finalizar Compra
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-emerald-600" />
                ¡Pedido Confirmado!
              </>
            )}
          </h2>
          {step === 1 && (
            <button
              id="btn-close-checkout"
              type="button"
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-zinc-950 rounded-lg hover:bg-zinc-50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8">
          {step === 1 ? (
            <form id="checkout-form" onSubmit={handleSubmit} className="space-y-6">
              {/* Resumen Simple Flotante */}
              <div className="p-4 bg-zinc-50 rounded-2xl border border-zinc-100 flex justify-between items-center">
                <div>
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Productos en pedido</p>
                  <p className="text-sm font-bold text-zinc-900">{cartItems.length} pantalones drill seleccionados</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Total a pagar</p>
                  <p className="text-lg font-extrabold text-zinc-950">${total.toFixed(2)}</p>
                </div>
              </div>

              {/* Sección 1: Datos Personales */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-1.5">
                  1. Información de Envío
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nombre Completo */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Nombre Completo *</label>
                    <input
                      id="input-fullname"
                      type="text"
                      name="fullName"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Juan Pérez"
                      className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.fullName ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    {formErrors.fullName && <p className="text-red-500 text-[11px] mt-1">{formErrors.fullName}</p>}
                  </div>

                  {/* Correo Electrónico */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Correo Electrónico *</label>
                    <input
                      id="input-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="juan@ejemplo.com"
                      className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.email ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    {formErrors.email && <p className="text-red-500 text-[11px] mt-1">{formErrors.email}</p>}
                  </div>
                </div>

                {/* Dirección Completa */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-700 mb-1">Dirección de Entrega *</label>
                  <input
                    id="input-address"
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Calle, Número, Depto, Colonia"
                    className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                      formErrors.address ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                    }`}
                  />
                  {formErrors.address && <p className="text-red-500 text-[11px] mt-1">{formErrors.address}</p>}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {/* Ciudad */}
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Ciudad *</label>
                    <input
                      id="input-city"
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="Madrid"
                      className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.city ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    {formErrors.city && <p className="text-red-500 text-[11px] mt-1">{formErrors.city}</p>}
                  </div>

                  {/* Código Postal */}
                  <div className="col-span-1">
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Código Postal *</label>
                    <input
                      id="input-zipcode"
                      type="text"
                      name="zipCode"
                      value={formData.zipCode}
                      onChange={handleInputChange}
                      placeholder="28001"
                      className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.zipCode ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    {formErrors.zipCode && <p className="text-red-500 text-[11px] mt-1">{formErrors.zipCode}</p>}
                  </div>

                  {/* Teléfono */}
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Teléfono Móvil *</label>
                    <input
                      id="input-phone"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="612345678"
                      className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                        formErrors.phone ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                      }`}
                    />
                    {formErrors.phone && <p className="text-red-500 text-[11px] mt-1">{formErrors.phone}</p>}
                  </div>
                </div>
              </div>

              {/* Sección 2: Pago Simulado */}
              <div className="space-y-4">
                <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-widest border-b border-zinc-100 pb-1.5">
                  2. Información de Pago (Simulación)
                </h3>

                <div className="space-y-4 p-4 rounded-2xl bg-zinc-50 border border-zinc-150">
                  {/* Número de Tarjeta */}
                  <div>
                    <label className="block text-xs font-semibold text-zinc-700 mb-1">Número de Tarjeta *</label>
                    <div className="relative">
                      <input
                        id="input-card-number"
                        type="text"
                        name="cardNumber"
                        value={formData.cardNumber}
                        onChange={handleInputChange}
                        placeholder="4000 1234 5678 9010"
                        className={`w-full pl-11 pr-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                          formErrors.cardNumber ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      <CreditCard className="w-5 h-5 text-zinc-400 absolute left-3.5 top-3" />
                    </div>
                    {formErrors.cardNumber && <p className="text-red-500 text-[11px] mt-1">{formErrors.cardNumber}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    {/* Vencimiento */}
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">Vencimiento *</label>
                      <input
                        id="input-card-expiry"
                        type="text"
                        name="cardExpiry"
                        value={formData.cardExpiry}
                        onChange={handleInputChange}
                        placeholder="MM/AA"
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                          formErrors.cardExpiry ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      {formErrors.cardExpiry && <p className="text-red-500 text-[11px] mt-1">{formErrors.cardExpiry}</p>}
                    </div>

                    {/* CVC */}
                    <div>
                      <label className="block text-xs font-semibold text-zinc-700 mb-1">CVC *</label>
                      <input
                        id="input-card-cvc"
                        type="password"
                        name="cardCvc"
                        value={formData.cardCvc}
                        onChange={handleInputChange}
                        placeholder="123"
                        className={`w-full px-4 py-2.5 text-sm rounded-xl border bg-white text-zinc-800 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-950 transition-all ${
                          formErrors.cardCvc ? 'border-red-500 focus:ring-red-400' : 'border-zinc-200'
                        }`}
                      />
                      {formErrors.cardCvc && <p className="text-red-500 text-[11px] mt-1">{formErrors.cardCvc}</p>}
                    </div>
                  </div>
                </div>
              </div>

              {/* Botón de Envío */}
              <div className="pt-4 flex flex-col gap-3">
                <button
                  id="btn-confirm-payment"
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-sm rounded-xl flex items-center justify-center gap-2 shadow-xs hover:shadow-md transition-all disabled:opacity-75 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    `Pagar y Registrar Pedido ($${total.toFixed(2)})`
                  )}
                </button>
                <div className="flex items-center justify-center gap-1.5 text-xs text-zinc-400">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" /> Transacción encriptada y segura de prueba
                </div>
              </div>
            </form>
          ) : (
            /* PASO 2: Confirmación Exitosa */
            <div className="text-center py-6 sm:py-8 space-y-6 max-w-md mx-auto">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center shadow-inner animate-bounce">
                  <CheckCircle className="w-10 h-10" />
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xl sm:text-2xl font-bold text-zinc-950">¡Gracias por tu compra en BECAMS!</h3>
                <p className="text-sm text-zinc-500">
                  Tu pedido ha sido procesado de forma simulada exitosamente.
                </p>
              </div>

              {/* Detalles del ticket de compra */}
              <div className="p-5 bg-zinc-50 rounded-2xl border border-zinc-150 text-left space-y-3">
                <div className="flex justify-between items-center pb-2.5 border-b border-zinc-200 text-xs">
                  <span className="text-zinc-500 font-semibold">Código de Pedido:</span>
                  <span className="font-extrabold text-zinc-900">{orderNumber}</span>
                </div>
                
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto">
                  {cartItems.map((item, index) => (
                    <div key={index} className="flex justify-between text-xs text-zinc-600">
                      <span className="line-clamp-1">{item.quantity}x {item.product.name} ({item.selectedSize})</span>
                      <span className="font-medium text-zinc-800">${(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="h-px bg-zinc-200 my-2"></div>

                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>Destinatario:</span>
                    <span className="font-medium text-zinc-800">{formData.fullName}</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>Dirección:</span>
                    <span className="font-medium text-zinc-800 line-clamp-1">{formData.address}, {formData.city}</span>
                  </div>
                  <div className="flex justify-between text-xs text-zinc-500">
                    <span>Correo electrónico:</span>
                    <span className="font-medium text-zinc-800">{formData.email}</span>
                  </div>
                </div>

                <div className="h-px bg-zinc-200 my-2"></div>

                <div className="flex justify-between text-sm font-extrabold text-zinc-950">
                  <span>Total Pagado:</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  id="btn-finish-checkout"
                  type="button"
                  onClick={handleFinish}
                  className="w-full h-11 bg-zinc-950 hover:bg-zinc-800 text-white font-medium text-sm rounded-xl shadow-xs hover:shadow-md transition-all"
                >
                  Volver al Catálogo
                </button>
                <p className="text-[11px] text-zinc-400">
                  Recibirás las notificaciones de envío falsas en tu bandeja pronto.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
