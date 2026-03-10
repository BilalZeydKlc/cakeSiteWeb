'use client';

import { useState, useEffect, useCallback } from 'react';
import {
    Order,
    OrderStatus,
    CAKE_MODELS,
    CAKE_FLAVORS,
    ORDER_STATUSES,
} from '@/lib/types';

type DateFilter = 'all' | 'today' | 'week';

function LoginGate({ onLogin }: { onLogin: (pw: string) => void }) {
    const [password, setPassword] = useState('');
    const [error, setError] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError(false);
        onLogin(password);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--cream)' }}>
            <div className="card max-w-sm w-full p-8 text-center">
                <div className="text-4xl mb-4">🔐</div>
                <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: 'var(--font-display)', color: 'var(--warm-brown)' }}>
                    Yönetici Paneli
                </h1>
                <p className="text-sm mb-6" style={{ color: 'var(--deep-rose)' }}>
                    Devam etmek için şifrenizi girin
                </p>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="password"
                        className="form-input text-center"
                        placeholder="Şifre"
                        value={password}
                        onChange={(e) => { setPassword(e.target.value); setError(false); }}
                        autoFocus
                    />
                    {error && <p className="text-sm" style={{ color: '#C62828' }}>Yanlış şifre</p>}
                    <button type="submit" className="btn-primary w-full">
                        Giriş Yap
                    </button>
                </form>
            </div>
        </div>
    );
}

function StatusBadge({ status }: { status: OrderStatus }) {
    const cls =
        status === 'Beklemede'
            ? 'status-beklemede'
            : status === 'Hazırlanıyor'
                ? 'status-hazirlaniyor'
                : status === 'Hazır'
                    ? 'status-hazir'
                    : 'status-teslim';

    return <span className={`status-badge ${cls}`}>{status}</span>;
}

export default function AdminPage() {
    const [adminSecret, setAdminSecret] = useState<string | null>(null);
    const [loginError, setLoginError] = useState(false);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(false);
    const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
    const [dateFilter, setDateFilter] = useState<DateFilter>('all');
    const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

    const fetchOrders = useCallback(async (secret: string) => {
        setLoading(true);
        try {
            const res = await fetch('/api/orders', {
                headers: { 'x-admin-secret': secret },
            });
            if (res.status === 401) {
                setAdminSecret(null);
                setLoginError(true);
                return;
            }
            const data = await res.json();
            setOrders(data.orders || []);
            setLastRefresh(new Date());
        } catch {
            console.error('Failed to fetch orders');
        } finally {
            setLoading(false);
        }
    }, []);

    function handleLogin(pw: string) {
        setAdminSecret(pw);
        setLoginError(false);
        fetchOrders(pw);
    }

    // Auto-refresh every 30 seconds
    useEffect(() => {
        if (!adminSecret) return;
        const interval = setInterval(() => {
            fetchOrders(adminSecret);
        }, 30000);
        return () => clearInterval(interval);
    }, [adminSecret, fetchOrders]);

    async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
        if (!adminSecret) return;
        try {
            const res = await fetch(`/api/orders/${orderId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'x-admin-secret': adminSecret,
                },
                body: JSON.stringify({ status: newStatus }),
            });
            if (res.ok) {
                setOrders((prev) =>
                    prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
                );
            }
        } catch (err) {
            console.error('Failed to update status', err);
        }
    }

    if (!adminSecret) {
        return <LoginGate onLogin={handleLogin} />;
    }

    if (loginError) {
        return <LoginGate onLogin={handleLogin} />;
    }

    // Filter orders
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    const weekFromNow = new Date(now);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    const weekEnd = weekFromNow.toISOString().split('T')[0];

    const filteredOrders = orders.filter((o) => {
        if (statusFilter !== 'all' && o.status !== statusFilter) return false;
        if (dateFilter === 'today' && o.deliveryDate !== today) return false;
        if (dateFilter === 'week' && (o.deliveryDate < today || o.deliveryDate > weekEnd)) return false;
        return true;
    });

    // Stats
    const stats = {
        total: orders.length,
        pending: orders.filter((o) => o.status === 'Beklemede').length,
        inProgress: orders.filter((o) => o.status === 'Hazırlanıyor').length,
        ready: orders.filter((o) => o.status === 'Hazır').length,
        delivered: orders.filter((o) => o.status === 'Teslim Edildi').length,
    };

    return (
        <div className="min-h-screen" style={{ background: 'var(--cream)' }}>
            {/* Header */}
            <header className="border-b px-4 md:px-8 py-5" style={{ background: 'white', borderColor: 'var(--card-border)' }}>
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🎂</span>
                        <h1 className="text-xl font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--warm-brown)' }}>
                            Yönetici Paneli
                        </h1>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-xs" style={{ color: 'var(--deep-rose)' }}>
                            Son güncelleme: {lastRefresh.toLocaleTimeString('tr-TR')}
                        </span>
                        <button
                            onClick={() => fetchOrders(adminSecret)}
                            className="filter-btn flex items-center gap-2"
                            disabled={loading}
                        >
                            <svg className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                            </svg>
                            Yenile
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 md:px-8 py-6">
                {/* Stats */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-8">
                    {[
                        { label: 'Toplam', value: stats.total, color: 'var(--warm-brown)' },
                        { label: 'Beklemede', value: stats.pending, color: '#E65100' },
                        { label: 'Hazırlanıyor', value: stats.inProgress, color: '#1565C0' },
                        { label: 'Hazır', value: stats.ready, color: '#2E7D32' },
                        { label: 'Teslim Edildi', value: stats.delivered, color: '#6A1B9A' },
                    ].map((stat) => (
                        <div key={stat.label} className="card p-4 text-center">
                            <div className="text-3xl font-bold mb-1" style={{ fontFamily: 'var(--font-display)', color: stat.color }}>
                                {stat.value}
                            </div>
                            <div className="text-xs font-medium" style={{ color: 'var(--deep-rose)' }}>{stat.label}</div>
                        </div>
                    ))}
                </div>

                {/* Filters */}
                <div className="flex flex-wrap gap-3 mb-6">
                    <div className="flex items-center gap-2">
                        <span className="text-sm font-medium" style={{ color: 'var(--warm-brown)' }}>Durum:</span>
                        <button
                            className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`}
                            onClick={() => setStatusFilter('all')}
                        >
                            Tümü
                        </button>
                        {ORDER_STATUSES.map((s) => (
                            <button
                                key={s}
                                className={`filter-btn ${statusFilter === s ? 'active' : ''}`}
                                onClick={() => setStatusFilter(s)}
                            >
                                {s}
                            </button>
                        ))}
                    </div>
                    <div className="flex items-center gap-2 ml-auto">
                        <span className="text-sm font-medium" style={{ color: 'var(--warm-brown)' }}>Tarih:</span>
                        {[
                            { value: 'all' as DateFilter, label: 'Tümü' },
                            { value: 'today' as DateFilter, label: 'Bugün' },
                            { value: 'week' as DateFilter, label: 'Bu Hafta' },
                        ].map((d) => (
                            <button
                                key={d.value}
                                className={`filter-btn ${dateFilter === d.value ? 'active' : ''}`}
                                onClick={() => setDateFilter(d.value)}
                            >
                                {d.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Orders */}
                {filteredOrders.length === 0 ? (
                    <div className="card p-12 text-center">
                        <div className="text-4xl mb-4">📭</div>
                        <p className="text-lg font-medium" style={{ color: 'var(--deep-rose)' }}>
                            {orders.length === 0 ? 'Henüz sipariş yok' : 'Filtreye uygun sipariş bulunamadı'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                        {filteredOrders.map((order) => {
                            const modelLabel = CAKE_MODELS.find((m) => m.value === order.cakeModel)?.label || order.cakeModel;
                            const modelEmoji = CAKE_MODELS.find((m) => m.value === order.cakeModel)?.emoji || '🎂';
                            const flavorInfo = CAKE_FLAVORS.find((f) => f.value === order.flavor);

                            return (
                                <div key={order.id} className="card p-5 flex flex-col gap-4">
                                    {/* Header */}
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="text-xs font-medium mb-1" style={{ color: 'var(--deep-rose)' }}>
                                                {new Date(order.createdAt).toLocaleDateString('tr-TR', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                    year: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </div>
                                            <div className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)', color: 'var(--warm-brown)' }}>
                                                #{order.id}
                                            </div>
                                        </div>
                                        <StatusBadge status={order.status} />
                                    </div>

                                    {/* Customer */}
                                    <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--cream)' }}>
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-lg" style={{ background: 'var(--dusty-rose-light)', color: 'var(--deep-rose)' }}>
                                            {order.customerName.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="font-semibold text-sm">{order.customerName}</div>
                                            <div className="text-xs" style={{ color: 'var(--deep-rose)' }}>{order.customerPhone}</div>
                                        </div>
                                    </div>

                                    {/* Order details */}
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span style={{ color: 'var(--deep-rose)' }}>Pasta:</span>
                                            <span className="font-medium">{modelEmoji} {modelLabel} — {order.servingSize} kişilik</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span style={{ color: 'var(--deep-rose)' }}>Çeşit:</span>
                                            <span className="flex items-center gap-2 font-medium">
                                                <span
                                                    className="w-3 h-3 rounded-full inline-block"
                                                    style={{
                                                        background: flavorInfo?.color || '#ddd',
                                                        border: order.flavor === 'vanilla' ? '1px solid #bbb' : 'none'
                                                    }}
                                                />
                                                {flavorInfo?.emoji} {flavorInfo?.label}
                                            </span>
                                        </div>
                                        {order.customText && (
                                            <div className="flex justify-between">
                                                <span style={{ color: 'var(--deep-rose)' }}>Yazı:</span>
                                                <span className="font-medium italic">&quot;{order.customText}&quot;</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between">
                                            <span style={{ color: 'var(--deep-rose)' }}>Teslim:</span>
                                            <span className="font-medium">
                                                {new Date(order.deliveryDate + 'T00:00:00').toLocaleDateString('tr-TR', {
                                                    day: '2-digit',
                                                    month: 'long',
                                                })} — {order.timeSlot}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Notes */}
                                    {order.notes && (
                                        <div className="p-3 rounded-xl text-sm" style={{ background: '#FFF8E1', border: '1px solid #FFE082' }}>
                                            <span className="font-medium">📝 Not:</span> {order.notes}
                                        </div>
                                    )}

                                    {/* Status Dropdown */}
                                    <div className="pt-2 border-t" style={{ borderColor: 'var(--card-border)' }}>
                                        <label className="block text-xs font-medium mb-2" style={{ color: 'var(--deep-rose)' }}>
                                            Durum Güncelle
                                        </label>
                                        <select
                                            className="form-input text-sm py-2"
                                            value={order.status}
                                            onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                                        >
                                            {ORDER_STATUSES.map((s) => (
                                                <option key={s} value={s}>{s}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </main>
        </div>
    );
}
