import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCartStore } from '../store/useCartStore';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import MagneticButton from '../components/ui/MagneticButton';

// Validation Schema
const checkoutSchema = z.object({
    student_id: z.string().regex(/^[B|M|D]\d{7}$/, { message: "รหัสนักศึกษาไม่ถูกต้อง (ตัวอย่าง: B6xxxxx)" }),
    first_name: z.string().min(2, { message: "กรุณากรอกชื่อจริง" }),
    last_name: z.string().min(2, { message: "กรุณากรอกนามสกุล" }),
    email: z.string().email({ message: "รูปแบบอีเมลไม่ถูกต้อง" }),
    year: z.string().min(1, { message: "กรุณาเลือกชั้นปี" }),
    phone_number: z.string().regex(/^0\d{9}$/, { message: "เบอร์โทรศัพท์ไม่ถูกต้อง (ต้องขึ้นต้นด้วย 0 และมี 10 หลัก)" }),
    delivery_method: z.enum(['Pickup', 'Shipping']),
    address: z.string().optional(),
    slip_file: z.any()
        .refine((files) => files?.length === 1, "กรุณาอัปโหลดสลิปโอนเงิน")
        .refine((files) => files?.[0]?.size <= 5000000, `ขนาดไฟล์สลิปต้องไม่เกิน 5MB`)
        .refine(
            (files) => ['image/jpeg', 'image/png'].includes(files?.[0]?.type),
            "รองรับเฉพาะไฟล์ .jpg และ .png เท่านั้น"
        ),
}).superRefine((data, ctx) => {
    if (data.delivery_method === 'Shipping' && (!data.address || data.address.trim().length === 0)) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'กรุณากรอกที่อยู่จัดส่ง',
            path: ['address'],
        });
    }
});

const Checkout = () => {
    const cart = useCartStore((state) => state.cart);
    const clearCart = useCartStore((state) => state.clearCart);
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const { register, handleSubmit, watch, formState: { errors } } = useForm({
        resolver: zodResolver(checkoutSchema),
        defaultValues: {
            delivery_method: 'Pickup'
        }
    });

    const deliveryMethod = watch('delivery_method');
    const cartTotal = cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
    // Add 50 THB if shipping
    const finalTotal = deliveryMethod === 'Shipping' ? cartTotal + 50 : cartTotal;

    if (cart.length === 0) {
        return (
            <div className="min-h-screen pt-24 pb-12 flex flex-col items-center justify-center">
                <h2 className="text-2xl font-bold text-dgt-blue mb-4">ตะกร้าสินค้าว่างเปล่า</h2>
                <button onClick={() => navigate('/')} className="text-dgt-orange hover:underline font-medium">
                    กลับไปเลือกสินค้า
                </button>
            </div>
        );
    }

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        try {
            const file = data.slip_file[0];
            const fileExt = file.name.split('.').pop();
            const fileName = `${data.student_id}_${Math.random()}.${fileExt}`;

            // 1. Upload Slip Image
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('payment_slips')
                .upload(fileName, file);

            if (uploadError) throw new Error('เกิดข้อผิดพลาดในการอัปโหลดรูปภาพสลิป: ' + uploadError.message);

            // Get public URL
            const { data: { publicUrl } } = supabase.storage
                .from('payment_slips')
                .getPublicUrl(fileName);

            // 2. Insert or Update Customer
            const { data: customerData, error: customerError } = await supabase
                .from('Customers')
                .upsert([{
                    student_id: data.student_id,
                    first_name: data.first_name,
                    last_name: data.last_name,
                    email: data.email,
                    year: parseInt(data.year),
                    phone_number: data.phone_number
                }], { onConflict: 'student_id' })
                .select()
                .single();

            if (customerError) throw new Error('เกิดข้อผิดพลาดข้อมูลลูกค้า: ' + customerError.message);

            // 3. Insert Order
            const { data: orderData, error: orderError } = await supabase
                .from('Orders')
                .insert([{
                    customer_id: customerData.id,
                    total_amount: finalTotal,
                    delivery_method: data.delivery_method,
                    address: data.delivery_method === 'Shipping' ? data.address : null,
                    slip_url: publicUrl,
                    payment_status: 'Pending'
                }])
                .select()
                .single();

            if (orderError) throw new Error('เกิดข้อผิดพลาดการสร้างออเดอร์: ' + orderError.message);

            // 4. Insert Order Items
            const orderItems = cart.map(item => ({
                order_id: orderData.id,
                product_id: item.product.id,
                size: item.size,
                quantity: item.quantity,
                unit_price: item.product.price
            }));

            const { error: itemsError } = await supabase
                .from('Order_Items')
                .insert(orderItems);

            if (itemsError) throw new Error('เกิดข้อผิดพลาดการจัดเก็บรายการสินค้า: ' + itemsError.message);

            clearCart();
            navigate('/success', { state: { orderId: orderData.id } });

        } catch (error) {
            console.error(error);
            alert(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 bg-dgt-light/50">
            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-dgt-dark mb-8">Checkout</h1>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Form Section */}
                    <div className="lg:col-span-2">
                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100">

                            <div className="space-y-4">
                                <h2 className="text-xl font-semibold text-dgt-blue border-b pb-2">ข้อมูลส่วนตัว</h2>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">รหัสนักศึกษา (Student ID)</label>
                                    <input
                                        {...register('student_id')}
                                        placeholder="B65xxxxx"
                                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.student_id ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20 focus:border-dgt-blue'}`}
                                    />
                                    {errors.student_id && <p className="text-red-500 text-xs mt-1">{errors.student_id.message}</p>}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อจริง (First Name)</label>
                                        <input {...register('first_name')} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.first_name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`} />
                                        {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">นามสกุล (Last Name)</label>
                                        <input {...register('last_name')} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.last_name ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`} />
                                        {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">อีเมล (Email)</label>
                                        <input {...register('email')} type="email" placeholder="example@mail.com" className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.email ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`} />
                                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">ชั้นปี (Year)</label>
                                        <select {...register('year')} className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.year ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`}>
                                            <option value="">เลือกชั้นปี...</option>
                                            {[1, 2, 3, 4, 5].map(y => <option key={y} value={y}>ปี {y}</option>)}
                                        </select>
                                        {errors.year && <p className="text-red-500 text-xs mt-1">{errors.year.message}</p>}
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">เบอร์โทรศัพท์ (Phone)</label>
                                        <input {...register('phone_number')} placeholder="08xxxxxxxx" className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.phone_number ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`} />
                                        {errors.phone_number && <p className="text-red-500 text-xs mt-1">{errors.phone_number.message}</p>}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4 pt-4">
                                <h2 className="text-xl font-semibold text-dgt-blue border-b pb-2">การจัดส่ง</h2>
                                <div className="flex gap-4">
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" value="Pickup" {...register('delivery_method')} className="text-dgt-orange focus:ring-dgt-orange" />
                                        <span className="text-gray-700">นัดรับที่มอ</span>
                                    </label>
                                    <label className="flex items-center gap-2 cursor-pointer">
                                        <input type="radio" value="Shipping" {...register('delivery_method')} className="text-dgt-orange focus:ring-dgt-orange" />
                                        <span className="text-gray-700">จัดส่งไปรษณีย์ (+50 ฿)</span>
                                    </label>
                                </div>

                                {deliveryMethod === 'Shipping' && (
                                    <div className="mt-4">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">ที่อยู่จัดส่ง (Shipping Address)</label>
                                        <textarea {...register('address')} rows="3" className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:outline-none transition-shadow ${errors.address ? 'border-red-500 focus:ring-red-200' : 'border-gray-300 focus:ring-dgt-blue/20'}`}></textarea>
                                        {errors.address && <p className="text-red-500 text-xs mt-1">{errors.address.message}</p>}
                                    </div>
                                )}
                            </div>

                            <div className="space-y-4 pt-4 pb-4 border-b">
                                <h2 className="text-xl font-semibold text-dgt-blue border-b pb-2">แจ้งชำระเงิน</h2>
                                <div className="bg-orange-50 p-4 rounded-lg border border-orange-100 text-sm text-gray-700 mb-4">
                                    <p className="font-semibold text-dgt-orange mb-1">โอนเงินเข้าบัญชี</p>
                                    <p>ธนาคาร: กสิกรไทย</p>
                                    <p>เลขบัญชี: 123-4-56789-0</p>
                                    <p>ชื่อบัญชี: สาขาวิชาศาสตร์และศิลป์ดิจิทัล</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">อัปโหลดสลิปโอนเงิน</label>
                                    <input type="file" accept="image/jpeg, image/png" {...register('slip_file')} className="block w-full text-sm text-gray-500
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-dgt-blue/10 file:text-dgt-blue
                    hover:file:bg-dgt-blue/20 transition-colors
                  "/>
                                    {errors.slip_file && <p className="text-red-500 text-xs mt-1">{errors.slip_file.message}</p>}
                                </div>
                            </div>

                            <MagneticButton
                                onClick={(e) => { /* Let hook-form handle it */ }}
                                className={`w-full mt-6 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'กำลังส่งข้อมูล...' : 'ยืนยันการสั่งซื้อ'}
                            </MagneticButton>
                        </form>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
                            <h2 className="text-xl font-semibold text-dgt-dark mb-6">สรุปคำสั่งซื้อ</h2>

                            <div className="space-y-4 mb-6">
                                {cart.map((item, index) => (
                                    <div key={index} className="flex justify-between items-center pb-4 border-b border-gray-50">
                                        <div>
                                            <p className="font-medium text-dgt-blue">{item.product.name}</p>
                                            <p className="text-sm text-gray-500">Size: {item.size} <span className="mx-1">•</span> Qty: {item.quantity}</p>
                                        </div>
                                        <p className="font-semibold">฿{item.product.price * item.quantity}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="space-y-2 text-sm text-gray-600 mb-6">
                                <div className="flex justify-between">
                                    <span>ยอดสินค้ารวม</span>
                                    <span>฿{cartTotal}</span>
                                </div>
                                {deliveryMethod === 'Shipping' && (
                                    <div className="flex justify-between text-dgt-orange">
                                        <span>ค่าจัดส่ง</span>
                                        <span>฿50</span>
                                    </div>
                                )}
                            </div>

                            <div className="pt-4 border-t flex justify-between items-baseline">
                                <span className="text-lg font-bold text-dgt-dark">ยอดรวมทั้งสิ้น</span>
                                <span className="text-2xl font-black text-dgt-blue">฿{finalTotal}</span>
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Checkout;
