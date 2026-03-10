export type CakeModel = 'round' | 'square' | 'heart' | 'tiered-2' | 'tiered-3';
export type CakeFlavor = 'strawberry' | 'chocolate' | 'lemon' | 'vanilla' | 'caramel';
export type ServingSize = 6 | 8 | 10 | 12;
export type TimeSlot = '10:00' | '13:00' | '16:00';
export type OrderStatus = 'Beklemede' | 'Hazırlanıyor' | 'Hazır' | 'Teslim Edildi';

export interface Order {
    id: string;
    cakeModel: CakeModel;
    servingSize: ServingSize;
    customText: string;
    flavor: CakeFlavor;
    deliveryDate: string;
    timeSlot: TimeSlot;
    customerName: string;
    customerPhone: string;
    notes: string;
    status: OrderStatus;
    createdAt: string;
}

export const CAKE_MODELS: { value: CakeModel; label: string; emoji: string }[] = [
    { value: 'round', label: 'Yuvarlak', emoji: '🎂' },
    { value: 'square', label: 'Kare', emoji: '🍰' },
    { value: 'heart', label: 'Kalp', emoji: '💖' },
    { value: 'tiered-2', label: '2 Katlı', emoji: '🎀' },
    { value: 'tiered-3', label: '3 Katlı', emoji: '👑' },
];

export const CAKE_FLAVORS: { value: CakeFlavor; label: string; emoji: string; color: string }[] = [
    { value: 'strawberry', label: 'Meyveli', emoji: '🍓', color: '#FF6B6B' },
    { value: 'chocolate', label: 'Çikolatalı', emoji: '🍫', color: '#6B4226' },
    { value: 'lemon', label: 'Limonlu', emoji: '🍋', color: '#F9D923' },
    { value: 'vanilla', label: 'Vanilyalı', emoji: '🍰', color: '#FFF3E0' },
    { value: 'caramel', label: 'Karamelli', emoji: '🎂', color: '#C9A96E' },
];

export const SERVING_SIZES: ServingSize[] = [6, 8, 10, 12];

export const TIME_SLOTS: TimeSlot[] = ['10:00', '13:00', '16:00'];

export const ORDER_STATUSES: OrderStatus[] = ['Beklemede', 'Hazırlanıyor', 'Hazır', 'Teslim Edildi'];
