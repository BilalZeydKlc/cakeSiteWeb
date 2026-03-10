'use client';

import { useState } from 'react';
import {
  Order,
  CakeModel,
  CakeFlavor,
  ServingSize,
  TimeSlot,
  CAKE_MODELS,
  CAKE_FLAVORS,
  SERVING_SIZES,
  TIME_SLOTS,
} from '@/lib/types';

function getMinDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  return d.toISOString().split('T')[0];
}



function SuccessScreen({ order, onReset }: { order: Order; onReset: () => void }) {
  const flavorLabel =
    CAKE_FLAVORS.find((f) => f.value === order.flavor)?.label || order.flavor;
  const modelLabel =
    CAKE_MODELS.find((m) => m.value === order.cakeModel)?.label || order.cakeModel;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(107, 66, 38, 0.3)', backdropFilter: 'blur(8px)' }}>
      <div className="card max-w-md w-full p-8 animate-scale-in text-center">
        <div className="w-20 h-20 mx-auto mb-6 rounded-full flex items-center justify-center animate-checkmark" style={{ background: 'var(--success-bg)' }}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none">
            <path d="M12 20L18 26L28 14" stroke="#2E7D32" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--warm-brown)' }}>
          Siparişiniz Alındı!
        </h2>
        <p className="text-sm mb-4" style={{ color: 'var(--deep-rose)' }}>Sipariş numaranız aşağıdadır</p>

        <div className="py-3 px-6 rounded-xl mb-6 inline-block" style={{ background: 'var(--cream)', border: '2px dashed var(--dusty-rose-light)' }}>
          <span className="text-3xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--dusty-rose)' }}>
            #{order.id}
          </span>
        </div>

        <div className="text-left space-y-3 p-5 rounded-xl mb-6" style={{ background: 'var(--cream)' }}>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--deep-rose)' }}>Pasta Modeli:</span>
            <span className="font-semibold">{modelLabel}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--deep-rose)' }}>Kişi Sayısı:</span>
            <span className="font-semibold">{order.servingSize} kişilik</span>
          </div>
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--deep-rose)' }}>Çeşit:</span>
            <span className="font-semibold">{flavorLabel}</span>
          </div>
          {order.customText && (
            <div className="flex justify-between text-sm">
              <span style={{ color: 'var(--deep-rose)' }}>Yazı:</span>
              <span className="font-semibold">&quot;{order.customText}&quot;</span>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span style={{ color: 'var(--deep-rose)' }}>Teslim:</span>
            <span className="font-semibold">{order.deliveryDate} — {order.timeSlot}</span>
          </div>
        </div>

        <button
          onClick={onReset}
          className="btn-primary w-full"
        >
          Yeni Sipariş Ver
        </button>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [cakeModel, setCakeModel] = useState<CakeModel | null>(null);
  const [servingSize, setServingSize] = useState<ServingSize | null>(null);
  const [customText, setCustomText] = useState('');
  const [flavor, setFlavor] = useState<CakeFlavor | null>(null);
  const [deliveryDate, setDeliveryDate] = useState('');
  const [timeSlot, setTimeSlot] = useState<TimeSlot | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  const canSubmit =
    cakeModel && servingSize && flavor && deliveryDate && timeSlot && customerName.trim() && customerPhone.trim();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cakeModel,
          servingSize,
          customText,
          flavor,
          deliveryDate,
          timeSlot,
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          notes: notes.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Bir hata oluştu.');
      setCompletedOrder(data.order);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Bir hata oluştu.';
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleReset() {
    setCakeModel(null);
    setServingSize(null);
    setCustomText('');
    setFlavor(null);
    setDeliveryDate('');
    setTimeSlot(null);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setCompletedOrder(null);
    setError('');
  }

  return (
    <>
      {completedOrder && <SuccessScreen order={completedOrder} onReset={handleReset} />}

      {/* Header */}
      <header className="text-center py-10 px-4">
        <h1
          className="text-4xl md:text-5xl font-bold mb-3"
          style={{ fontFamily: 'var(--font-display)', color: 'var(--warm-brown)' }}
        >
          Pasta Sipariş
        </h1>
        <p className="text-base max-w-md mx-auto" style={{ color: 'var(--deep-rose)' }}>
          Özel günleriniz için hayalinizdeki pastayı tasarlayın
        </p>
        <div className="decorative-line max-w-xs mx-auto" />
      </header>

      {/* Form */}
      <main className="flex-1 px-4 pb-12 max-w-2xl mx-auto w-full">
        <form onSubmit={handleSubmit} className="space-y-10">

          {/* Cake Model */}
          <section className="animate-fade-in-up">
            <h2 className="section-heading">Pasta Modeli</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CAKE_MODELS.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  className={`selection-card ${cakeModel === m.value ? 'selected' : ''}`}
                  onClick={() => setCakeModel(m.value)}
                >
                  <div className="text-3xl mb-2">{m.emoji}</div>
                  <div className="text-sm font-medium">{m.label}</div>
                </button>
              ))}
            </div>
          </section>

          {/* Serving Size */}
          <section className="animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
            <h2 className="section-heading">Kaç Kişilik?</h2>
            <div className="flex flex-wrap gap-3">
              {SERVING_SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`pill-button ${servingSize === s ? 'selected' : ''}`}
                  onClick={() => setServingSize(s)}
                >
                  {s} kişilik
                </button>
              ))}
            </div>
          </section>

          {/* Custom Text */}
          <section className="animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            <h2 className="section-heading">Üzerine Yazılacak Yazı</h2>
            <input
              type="text"
              className="form-input"
              placeholder="Ör: İyi ki doğdun Elif!"
              maxLength={50}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
            />
            <div className="text-right text-xs mt-1" style={{ color: 'var(--deep-rose)' }}>
              {customText.length}/50
            </div>
          </section>

          {/* Flavor */}
          <section className="animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
            <h2 className="section-heading">Pasta Çeşidi</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {CAKE_FLAVORS.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  className={`selection-card ${flavor === f.value ? 'selected' : ''}`}
                  onClick={() => setFlavor(f.value)}
                >
                  <div className="text-3xl mb-2">{f.emoji}</div>
                  <div className="text-sm font-medium">{f.label}</div>
                  <div
                    className="w-4 h-4 rounded-full mx-auto mt-2"
                    style={{
                      background: f.color,
                      border: f.value === 'vanilla' ? '1px solid #ddd' : 'none'
                    }}
                  />
                </button>
              ))}
            </div>
          </section>

          {/* Delivery Date & Time */}
          <section className="animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            <h2 className="section-heading">Teslim Tarihi</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                  Tarih
                </label>
                <input
                  type="date"
                  className="form-input"
                  min={getMinDate()}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                  Saat Dilimi
                </label>
                <div className="flex flex-wrap gap-2">
                  {TIME_SLOTS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={`pill-button ${timeSlot === t ? 'selected' : ''}`}
                      onClick={() => setTimeSlot(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Customer Info */}
          <section className="animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
            <h2 className="section-heading">Müşteri Bilgileri</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                  Ad Soyad *
                </label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Adınız ve soyadınız"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                  Telefon *
                </label>
                <input
                  type="tel"
                  className="form-input"
                  placeholder="05XX XXX XX XX"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                  Özel Not
                </label>
                <textarea
                  className="form-input"
                  rows={3}
                  placeholder="Eklemek istediğiniz notlar (opsiyonel)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  style={{ resize: 'vertical' }}
                />
              </div>
            </div>
          </section>

          {/* Error */}
          {error && (
            <div className="p-4 rounded-xl text-center text-sm" style={{ background: '#FFF0F0', color: '#C62828', border: '1px solid #FFCDD2' }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <div className="text-center pt-4">
            <button
              type="submit"
              className="btn-primary text-lg px-12"
              disabled={!canSubmit || submitting}
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" className="opacity-25" />
                    <path fill="currentColor" className="opacity-75" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Gönderiliyor...
                </>
              ) : (
                'Sipariş Ver'
              )}
            </button>
            {!canSubmit && (
              <p className="text-xs mt-3" style={{ color: 'var(--deep-rose)' }}>
                Lütfen tüm zorunlu alanları doldurun
              </p>
            )}
          </div>
        </form>
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-sm" style={{ color: 'var(--dusty-rose-dark)' }}>
        <div className="decorative-line max-w-xs mx-auto" />
        <div className="flex items-center justify-center gap-3">
          <p>Pasta Sipariş © {new Date().getFullYear()}</p>
          <a
            href="/admin"
            className="opacity-30 hover:opacity-70 transition-opacity"
            title="Yönetici"
            style={{ fontSize: '14px' }}
          >
            🔒
          </a>
        </div>
      </footer>
    </>
  );
}
