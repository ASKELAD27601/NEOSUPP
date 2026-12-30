import React, { useEffect, useState } from 'react';
import { X, LogOut, Package, MapPin, Check, Loader2, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import {
  cancelUserOrder,
  loadUserOrders,
  StoredOrder,
  UserPrivateInfo,
} from '../services/firestoreService';

interface AccountDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_LABELS: Record<StoredOrder['status'], { label: string; className: string }> = {
  pending: {
    label: 'Pendiente',
    className: 'bg-[#EFF6FF] dark:bg-[#3B82F6]/15 text-[#1D4ED8] dark:text-[#93C5FD]',
  },
  confirmed: {
    label: 'Confirmado',
    className: 'bg-[#ECFDF5] dark:bg-[#10B981]/15 text-[#047857] dark:text-[#6EE7B7]',
  },
  cancelled: {
    label: 'Cancelado',
    className: 'bg-[#FEF2F2] dark:bg-[#EF4444]/15 text-[#B91C1C] dark:text-[#FCA5A5]',
  },
};

export const AccountDrawer: React.FC<AccountDrawerProps> = ({
  isOpen,
  onClose,
  onNotify,
}) => {
  const {
    user,
    authReady,
    isSigningIn,
    authError,
    privateInfo,
    signInWithGoogle,
    signOutUser,
    updatePrivateInfo,
    clearAuthError,
  } = useAuth();

  const [activeSection, setActiveSection] = useState<'orders' | 'delivery'>('orders');
  const [orders, setOrders] = useState<StoredOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);
  const [savingInfo, setSavingInfo] = useState(false);
  const [formState, setFormState] = useState<UserPrivateInfo>({
    email: '',
    phone: '',
    address: '',
    city: '',
    mapsLink: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    setFormState({
      email: privateInfo?.email || user?.email || '',
      phone: privateInfo?.phone || '',
      address: privateInfo?.address || '',
      city: privateInfo?.city || '',
      mapsLink: privateInfo?.mapsLink || '',
    });
  }, [isOpen, privateInfo, user]);

  useEffect(() => {
    if (!isOpen || !authReady || !user) {
      setOrders([]);
      return;
    }
    let cancelled = false;
    setLoadingOrders(true);
    loadUserOrders(user.uid)
      .then((list) => {
        if (!cancelled) setOrders(list);
      })
      .catch((err) => {
        console.error('Failed to load orders:', err);
        if (!cancelled) onNotify('No se pudieron cargar tus pedidos.');
      })
      .finally(() => {
        if (!cancelled) setLoadingOrders(false);
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen, authReady, user, onNotify]);

  const handleSaveDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingInfo(true);
    try {
      await updatePrivateInfo(formState);
      onNotify('Datos de envío guardados en tu cuenta.');
    } catch (err) {
      console.error('Failed to save delivery info:', err);
      onNotify('No se pudieron guardar tus datos.');
    } finally {
      setSavingInfo(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setCancellingId(orderId);
    try {
      await cancelUserOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
      setConfirmCancelId(null);
      onNotify('Pedido cancelado.');
    } catch (err) {
      console.error('Failed to cancel order:', err);
      onNotify('No se pudo cancelar el pedido.');
    } finally {
      setCancellingId(null);
    }
  };

  const formatMoney = (amount: number, currency: string) => {
    if (currency === 'Bs.') {
      return `${amount % 1 === 0 ? amount : amount.toFixed(2)} Bs.`;
    }
    return `${currency}${amount.toFixed(2)}`;
  };

  const formatDate = (ms: number) => {
    if (!ms) return 'Reciente';
    try {
      return new Intl.DateTimeFormat('es-BO', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(ms));
    } catch {
      return 'Reciente';
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/25 dark:bg-black/60 backdrop-blur-[4px]"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-6">
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="w-screen max-w-md liquid-glass-sheet border-l border-white/70 dark:border-white/10 text-[#111111] dark:text-[#F5F5F7] flex flex-col justify-between relative"
            >
              {/* Header */}
              <div className="border-b border-[#EFEFEF] dark:border-[#23232A] px-6 py-5 flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.2em] uppercase">
                  Mi cuenta
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar cuenta"
                  className="p-2 -mr-2 text-[#8E939C] hover:text-[#111111] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" strokeWidth={1.8} />
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto px-6 py-6">
                {!user ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-10 space-y-6">
                    <div className="w-16 h-16 rounded-full bg-[#F3F4F6] dark:bg-[#1C1C22] flex items-center justify-center">
                      <span className="font-display text-2xl font-extrabold tracking-tighter">
                        N+
                      </span>
                    </div>

                    <div className="space-y-2 max-w-xs">
                      <h3 className="font-display text-2xl font-bold uppercase tracking-tight">
                        Guarda tu progreso
                      </h3>
                      <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] leading-relaxed">
                        Inicia sesión con Google para sincronizar tu carrito en la nube, guardar tus datos de entrega y revisar tus pedidos.
                      </p>
                    </div>

                    {authError && (
                      <div className="text-xs text-[#B91C1C] dark:text-[#FCA5A5] bg-[#FEF2F2] dark:bg-[#EF4444]/10 rounded-2xl px-4 py-2.5 max-w-xs">
                        {authError}
                        <button
                          type="button"
                          onClick={clearAuthError}
                          className="ml-2 underline cursor-pointer"
                        >
                          Ok
                        </button>
                      </div>
                    )}

                    <button
                      type="button"
                      disabled={isSigningIn || !authReady}
                      onClick={async () => {
                        const signedIn = await signInWithGoogle();
                        if (signedIn) {
                          onNotify(`Bienvenido, ${signedIn.displayName || 'atleta'}.`);
                        }
                      }}
                      className="editorial-blue-pill w-full max-w-xs py-3.5 px-6 text-xs font-semibold flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                    >
                      {isSigningIn ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                          <path
                            fill="currentColor"
                            d="M21.805 10.023H12v3.955h5.617c-.242 1.298-.977 2.398-2.082 3.137v2.605h3.371c1.973-1.816 3.109-4.492 3.109-7.668 0-.707-.063-1.387-.21-2.029z"
                          />
                          <path
                            fill="currentColor"
                            d="M12 22c2.805 0 5.156-.93 6.875-2.52l-3.371-2.605c-.93.625-2.121.992-3.504.992-2.695 0-4.977-1.82-5.789-4.266H2.727v2.688C4.438 19.688 7.945 22 12 22z"
                          />
                          <path
                            fill="currentColor"
                            d="M6.211 13.601A5.996 5.996 0 0 1 5.898 12c0-.555.098-1.094.313-1.601V7.711H2.727A9.995 9.995 0 0 0 2 12c0 1.613.387 3.141 1.074 4.289l3.137-2.688z"
                          />
                          <path
                            fill="currentColor"
                            d="M12 6.133c1.523 0 2.891.523 3.969 1.551l2.977-2.977C17.152 3.035 14.805 2 12 2 7.945 2 4.438 4.313 2.727 7.711l3.484 2.688C7.023 7.953 9.305 6.133 12 6.133z"
                          />
                        </svg>
                      )}
                      <span>Continuar con Google</span>
                    </button>

                    <div className="flex items-center gap-1.5 text-[11px] text-[#8E939C] dark:text-[#9CA3AF]">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>Tus datos personales están protegidos</span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* User Identity Card */}
                    <div className="flex items-center gap-3.5 pb-5 border-b border-[#EFEFEF] dark:border-[#23232A]">
                      {user.photoURL ? (
                        <img
                          src={user.photoURL}
                          alt={user.displayName || 'Usuario'}
                          className="w-12 h-12 rounded-full object-cover border border-[#E5E7EB] dark:border-[#2E2E36]"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D] flex items-center justify-center font-display font-bold text-lg">
                          {(user.displayName || user.email || 'N')[0].toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-bold truncate">
                          {user.displayName || 'Cliente NEOSUPP'}
                        </p>
                        <p className="text-xs text-[#6B7280] dark:text-[#9CA3AF] truncate">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {/* Section Switcher */}
                    <div className="flex gap-2 bg-[#F3F4F6] dark:bg-[#1E1E24] p-1 rounded-full">
                      <button
                        type="button"
                        onClick={() => setActiveSection('orders')}
                        className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          activeSection === 'orders'
                            ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                            : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <Package className="w-3.5 h-3.5" />
                        <span>Pedidos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveSection('delivery')}
                        className={`flex-1 py-2 px-3 rounded-full text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          activeSection === 'delivery'
                            ? 'bg-[#111111] dark:bg-[#F5F5F7] text-white dark:text-[#0B0B0D]'
                            : 'text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7]'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Envío</span>
                      </button>
                    </div>

                    {/* Orders List */}
                    {activeSection === 'orders' && (
                      <div className="space-y-3">
                        {loadingOrders ? (
                          <div className="py-12 flex justify-center">
                            <Loader2 className="w-5 h-5 animate-spin text-[#8E939C]" />
                          </div>
                        ) : orders.length === 0 ? (
                          <div className="py-12 text-center space-y-2">
                            <Package className="w-8 h-8 mx-auto text-[#D4D7DD] dark:text-[#3F3F46]" strokeWidth={1.5} />
                            <p className="text-xs font-semibold text-[#111111] dark:text-[#F5F5F7]">
                              Aún no tienes pedidos guardados
                            </p>
                            <p className="text-[11px] text-[#8E939C] dark:text-[#9CA3AF]">
                              Tus futuras compras aparecerán aquí automáticamente.
                            </p>
                          </div>
                        ) : (
                          orders.map((order) => {
                            const statusMeta = STATUS_LABELS[order.status];
                            return (
                              <div
                                key={order.id}
                                className="rounded-2xl border border-[#EFEFEF] dark:border-[#26262E] bg-[#F8F9FA]/80 dark:bg-[#16161B] p-4 space-y-2.5"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <p className="text-xs font-bold tracking-wide">
                                      {order.orderNumber}
                                    </p>
                                    <p className="text-[11px] text-[#8E939C] dark:text-[#9CA3AF]">
                                      {formatDate(order.createdAtMs)} · {order.itemCount}{' '}
                                      {order.itemCount === 1 ? 'artículo' : 'artículos'}
                                    </p>
                                  </div>
                                  <span
                                    className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full ${statusMeta.className}`}
                                  >
                                    {statusMeta.label}
                                  </span>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-[#E5E7EB]/60 dark:border-[#26262E] text-xs">
                                  <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                                    {order.deliveryMethod === 'sucre'
                                      ? 'Delivery Sucre'
                                      : `Nacional · ${order.deliveryCity || 'Bolivia'}`}
                                  </span>
                                  <span className="font-display text-base font-bold tabular-nums">
                                    {formatMoney(order.total, order.currency)}
                                  </span>
                                </div>

                                {order.status === 'pending' && (
                                  <div className="pt-1 flex justify-end">
                                    {confirmCancelId === order.id ? (
                                      <div className="flex items-center gap-2 text-[11px]">
                                        <span className="text-[#6B7280] dark:text-[#9CA3AF]">
                                          ¿Cancelar pedido?
                                        </span>
                                        <button
                                          type="button"
                                          disabled={cancellingId === order.id}
                                          onClick={() => handleCancelOrder(order.id)}
                                          className="text-[#B91C1C] dark:text-[#FCA5A5] font-semibold hover:underline cursor-pointer"
                                        >
                                          {cancellingId === order.id ? 'Cancelando...' : 'Sí, cancelar'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setConfirmCancelId(null)}
                                          className="text-[#6B7280] dark:text-[#9CA3AF] hover:underline cursor-pointer"
                                        >
                                          No
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => setConfirmCancelId(order.id)}
                                        className="text-[11px] text-[#8E939C] hover:text-[#B91C1C] dark:hover:text-[#FCA5A5] transition-colors cursor-pointer"
                                      >
                                        Cancelar pedido
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}

                    {/* Saved Delivery Details Form */}
                    {activeSection === 'delivery' && (
                      <form onSubmit={handleSaveDelivery} className="space-y-3.5 text-xs">
                        <div>
                          <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">
                            Teléfono móvil
                          </label>
                          <input
                            type="tel"
                            maxLength={30}
                            value={formState.phone}
                            onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                            placeholder="+591 70000000"
                            className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">
                            Ciudad / Departamento
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={formState.city}
                            onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                            placeholder="Ej. Sucre"
                            className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">
                            Dirección o agencia
                          </label>
                          <input
                            type="text"
                            maxLength={200}
                            value={formState.address}
                            onChange={(e) => setFormState({ ...formState, address: e.target.value })}
                            placeholder="Ej. Calle Junín #123"
                            className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[#6B7280] dark:text-[#9CA3AF] block mb-1.5 font-medium">
                            Enlace de Google Maps (opcional)
                          </label>
                          <input
                            type="url"
                            maxLength={400}
                            value={formState.mapsLink}
                            onChange={(e) => setFormState({ ...formState, mapsLink: e.target.value })}
                            placeholder="https://maps.google.com/..."
                            className="w-full bg-[#F8F9FA] dark:bg-[#0E0E12] border border-[#E5E7EB] dark:border-[#2A2A32] rounded-full px-4 py-2.5 text-[#111111] dark:text-[#F5F5F7] focus:border-[#111111] dark:focus:border-[#3B82F6] focus:outline-none"
                          />
                        </div>
                        <button
                          type="submit"
                          disabled={savingInfo}
                          className="editorial-blue-pill w-full py-3 mt-2 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          {savingInfo ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Check className="w-4 h-4" />
                          )}
                          <span>Guardar datos de envío</span>
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>

              {/* Footer Sign Out */}
              {user && (
                <div className="border-t border-[#EFEFEF] dark:border-[#23232A] px-6 py-4">
                  <button
                    type="button"
                    onClick={async () => {
                      await signOutUser();
                      onNotify('Sesión cerrada.');
                    }}
                    className="w-full py-2.5 rounded-full text-xs font-semibold text-[#6B7280] dark:text-[#9CA3AF] hover:text-[#111111] dark:hover:text-[#F5F5F7] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar sesión</span>
                  </button>
                </div>
              )}
            </motion.aside>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
