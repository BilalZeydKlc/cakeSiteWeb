import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import OrderModel from '@/lib/models/Order';
import { OrderStatus } from '@/lib/types';

export async function PATCH(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const secret = request.headers.get('x-admin-secret');
        if (!secret || secret !== process.env.ADMIN_PASSWORD) {
            return NextResponse.json({ error: 'Yetkisiz erişim.' }, { status: 401 });
        }

        const { id } = await params;
        const body = await request.json();
        const { status } = body as { status: OrderStatus };

        if (!status) {
            return NextResponse.json(
                { error: 'Durum belirtilmedi.' },
                { status: 400 }
            );
        }

        await connectDB();
        const order = await OrderModel.findOneAndUpdate(
            { id },
            { status },
            { new: true }
        ).lean();

        if (!order) {
            return NextResponse.json(
                { error: 'Sipariş bulunamadı.' },
                { status: 404 }
            );
        }

        return NextResponse.json({ success: true, order });
    } catch (error) {
        console.error('Error updating order:', error);
        return NextResponse.json(
            { error: 'Sipariş güncellenirken bir hata oluştu.' },
            { status: 500 }
        );
    }
}
