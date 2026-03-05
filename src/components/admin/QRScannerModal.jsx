import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { supabase } from '../../lib/supabaseClient';

const QRScannerModal = ({ isOpen, onClose, onScanSuccess }) => {
    const [isScanning, setIsScanning] = useState(false);
    const [scanResult, setScanResult] = useState('');
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setIsScanning(false);
            return;
        }

        // Wait a small tick so the DOM element #reader exists
        const timer = setTimeout(() => {
            const scanner = new Html5QrcodeScanner('reader', {
                qrbox: { width: 250, height: 250 },
                fps: 10,
            }, false);

            scanner.render(
                (text) => {
                    scanner.clear();
                    handleScan(text);
                },
                (error) => {
                    // Ignore scan errors as they happen constantly when no code is visible
                }
            );

            setIsScanning(true);

            return () => {
                scanner.clear().catch(error => {
                    console.error('Failed to clear html5QrcodeScanner. ', error);
                });
            };
        }, 100);

        return () => clearTimeout(timer);
    }, [isOpen]);

    const handleScan = async (orderId) => {
        setProcessing(true);
        setScanResult('กำลังตรวจสอบข้อมูล... ' + orderId.slice(0, 8));

        try {
            // Verify order exists and is Verified
            const { data, error } = await supabase
                .from('Orders')
                .select('*, Customers(first_name, last_name)')
                .eq('id', orderId)
                .single();

            if (error || !data) {
                alert('ไม่พบข้อมูลคำสั่งซื้อในระบบ หรือสแกนผิดพลาด');
                setProcessing(false);
                onClose();
                return;
            }

            if (data.delivery_status === 'Delivered') {
                alert('⚠️ ออเดอร์นี้ได้ทำการรับสินค้าไปแล้ว');
                setProcessing(false);
                onClose();
                return;
            }

            if (data.payment_status !== 'Verified') {
                alert('❌ ออเดอร์นี้ยังไม่ได้รับการยืนยันการชำระเงิน กรุณาอนุมัติยอดก่อน');
                setProcessing(false);
                onClose();
                return;
            }

            // Confirm delivery
            const confirmed = window.confirm(`รับสินค้าสำหรับ: ${data.Customers.first_name} ${data.Customers.last_name}\nออเดอร์ยอด ${data.total_amount} ฿\nต้องการยืนยันการรับสินค้าหรือไม่?`);

            if (confirmed) {
                const { error: updateError } = await supabase
                    .from('Orders')
                    .update({ delivery_status: 'Delivered' })
                    .eq('id', orderId);

                if (updateError) throw updateError;
                alert('✅ ยืนยันการรับสินค้าเรียบร้อยแล้ว!');
                onScanSuccess(); // Refresh dashboard
            }

        } catch (err) {
            console.error(err);
            alert('เกิดข้อผิดพลาด: ' + err.message);
        } finally {
            setProcessing(false);
            onClose();
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={onClose}>
            <div className="relative max-w-lg w-full bg-white rounded-2xl overflow-hidden shadow-2xl p-6" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between items-center border-b pb-4 mb-4">
                    <h3 className="font-bold text-xl text-dgt-dark">สแกน QR Code รับสินค้า</h3>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-800 text-2xl leading-none">&times;</button>
                </div>

                {processing ? (
                    <div className="py-12 flex flex-col items-center justify-center">
                        <div className="w-12 h-12 border-4 border-dgt-blue border-t-transparent rounded-full animate-spin mb-4"></div>
                        <p className="text-gray-600 animate-pulse">{scanResult}</p>
                    </div>
                ) : (
                    <div>
                        <div id="reader" className="w-full bg-black/5 rounded-xl overflow-hidden" style={{ minHeight: '300px' }}></div>
                        <p className="text-center text-sm text-gray-500 mt-4">นำ QR Code จากมือถือนักศึกษามาส่องที่หน้ากล้อง</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default QRScannerModal;
