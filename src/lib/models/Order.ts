import mongoose, { Schema, Document } from 'mongoose';

export interface IOrder extends Document {
    id: string;
    cakeModel: string;
    servingSize: number;
    customText: string;
    flavor: string;
    deliveryDate: string;
    timeSlot: string;
    customerName: string;
    customerPhone: string;
    notes: string;
    status: string;
    createdAt: string;
}

const OrderSchema = new Schema<IOrder>(
    {
        id: { type: String, required: true, unique: true },
        cakeModel: { type: String, required: true },
        servingSize: { type: Number, required: true },
        customText: { type: String, default: '' },
        flavor: { type: String, required: true },
        deliveryDate: { type: String, required: true },
        timeSlot: { type: String, required: true },
        customerName: { type: String, required: true },
        customerPhone: { type: String, required: true },
        notes: { type: String, default: '' },
        status: { type: String, default: 'Beklemede' },
        createdAt: { type: String, required: true },
    },
    { collection: 'orders' }
);

const OrderModel = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default OrderModel;
