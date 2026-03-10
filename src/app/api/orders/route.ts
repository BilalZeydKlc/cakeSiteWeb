import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import OrderModel from '@/lib/models/Order';
import { Order } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            cakeModel,
            servingSize,
            customText,
            flavor,
            deliveryDate,
            timeSlot,
            customerName,
            customerPhone,
            notes,
        } = body;

        // Basic validation
        if (!cakeModel || !servingSize || !flavor || !deliveryDate || !timeSlot || !customerName || !customerPhone) {
            return NextResponse.json(
                { error: 'Lütfen tüm zorunlu alanları doldurun.' },
                { status: 400 }
            );
        }

        await connectDB();

        const order: Order = {
            id: uuidv4().slice(0, 8).toUpperCase(),
            cakeModel,
            servingSize: Number(servingSize) as Order['servingSize'],
            customText: customText || '',
            flavor,
            deliveryDate,
            timeSlot,
            customerName,
            customerPhone,
            notes: notes || '',
            status: 'Beklemede',
            createdAt: new Date().toISOString(),
        };

        await OrderModel.create(order);

        return NextResponse.json({ success: true, order }, { status: 201 });
    } catch (error) {
        console.error('Error creating order:', error);
        return NextResponse.json(
            { error: 'Sipariş oluşturulurken bir hata oluştu.' },
            { status: 500 }
        );
    }
}

export async function GET(request: NextRequest) {
    try {
        const secret = request.headers.get('x-admin-secret');
        if (!secret || secret !== process.env.ADMIN_PASSWORD) {
            return NextResponse.json({ error: 'Yetkisiz erişim.' }, { status: 401 });
        }

        await connectDB();
        const orders = await OrderModel.find().sort({ createdAt: -1 }).lean();

        return NextResponse.json({ orders });
    } catch (error) {
        console.error('Error fetching orders:', error);
        return NextResponse.json(
            { error: 'Siparişler alınırken bir hata oluştu.' },
            { status: 500 }
        );
    }
}
