import { Link, useLocation } from 'react-router-dom';
import QRCode from 'react-qr-code';

const Success = () => {
    const location = useLocation();
    const orderId = location.state?.orderId;
    return (
        <div className="min-h-[80vh] flex flex-col items-center justify-center px-4 bg-dgt-light/30">
            <div className="bg-white p-10 rounded-3xl shadow-xl max-w-md w-full text-center border top-gray-100">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500 text-4xl">
                    ✓
                </div>
                <h1 className="text-3xl font-bold text-dgt-blue mb-4">สั่งซื้อสำเร็จ!</h1>
                <p className="text-gray-600 mb-6 leading-relaxed">
                    ขอบคุณที่สั่งพรีออเดอร์เสื้อช็อป DGT ครับ<br />
                    แอดมินจะตรวจสอบการชำระเงินและแจ้งผลทางอีเมล<br />
                    โปรดบันทึกภาพหน้าจอนี้ไว้เพื่อรับสินค้า
                </p>

                {orderId && (
                    <div className="bg-gray-50 p-6 rounded-2xl mb-8 flex flex-col items-center border border-gray-100">
                        <p className="text-sm text-gray-500 font-semibold uppercase tracking-widest mb-4">Pickup QR Code</p>
                        <div className="bg-white p-4 rounded-xl shadow-sm">
                            <QRCode value={orderId} size={150} />
                        </div>
                        <p className="text-xs text-gray-400 font-mono mt-4">ID: {orderId.split('-')[0]}...</p>
                    </div>
                )}
                <Link
                    to="/"
                    className="inline-block w-full bg-dgt-dark text-white font-semibold py-3 px-6 rounded-xl hover:bg-black transition-colors"
                >
                    กลับสู่หน้าหลัก
                </Link>
            </div>
        </div>
    );
};

export default Success;
