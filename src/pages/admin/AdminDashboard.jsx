import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import QRScannerModal from '../../components/admin/QRScannerModal';
import emailjs from '@emailjs/browser';

const AdminDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [summary, setSummary] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedSlip, setSelectedSlip] = useState(null);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // In a real app, you'd check auth session here first.
        // Assuming admin is authenticated for this demo.
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch Orders (Mock approach for the UI structure, you need matching SQL schema)
            // Since we bypassed customer creation in checkout for demo, this query might fail if missing tables
            const { data: ordersData, error: ordersError } = await supabase
                .from('Orders')
                .select(`
          *,
          Customers ( student_id, first_name, last_name, phone_number, email )
        `)
                .order('created_at', { ascending: false });

            if (ordersError) throw ordersError;
            setOrders(ordersData || []);

            // Fetch Summary View
            const { data: summaryData, error: summaryError } = await supabase
                .from('order_summary_by_size')
                .select('*');

            if (!summaryError && summaryData) {
                setSummary(summaryData);
            }

        } catch (error) {
            console.error("Error fetching admin data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleApprove = async (order) => {
        try {
            const { error } = await supabase
                .from('Orders')
                .update({ payment_status: 'Verified' })
                .eq('id', order.id);

            if (error) throw error;

            // Send Email Notification
            const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
            const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
            const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

            if (serviceId && templateId && publicKey && order.Customers?.email) {
                try {
                    await emailjs.send(
                        serviceId,
                        templateId,
                        {
                            to_name: order.Customers.first_name,
                            to_email: order.Customers.email,
                            order_id: order.id,
                            total_amount: order.total_amount,
                        },
                        publicKey
                    );
                    console.log('Email sent successfully');
                } catch (emailErr) {
                    console.error('Failed to send email:', emailErr);
                }
            }

            // Refresh data to update table and summary
            fetchData();
            alert('Approved successfully!');
        } catch (error) {
            console.error(error);
            alert('Error approving order');
        }
    };

    const handleDelete = async (orderId) => {
        if (!window.confirm('คุณต้องการลบคำสั่งซื้อนี้ใช่หรือไม่? ข้อมูลที่เกี่ยวข้องจะถูกลบทั้งหมด')) return;

        try {
            const { error } = await supabase
                .from('Orders')
                .delete()
                .eq('id', orderId);

            if (error) throw error;

            fetchData();
        } catch (error) {
            console.error(error);
            alert('Error deleting order: ' + error.message);
        }
    };

    if (isLoading) return <div className="min-h-screen pt-24 pb-12 flex justify-center items-center">Loading...</div>;

    return (
        <div className="min-h-screen pt-24 pb-12 bg-gray-50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <h1 className="text-3xl font-bold text-dgt-dark mb-8">Admin Dashboard</h1>

                {/* Dashboard Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-dgt-blue">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Orders</h3>
                        <p className="text-3xl font-bold text-dgt-dark">{orders.length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-green-500">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Verified</h3>
                        <p className="text-3xl font-bold text-dgt-dark">{orders.filter(o => o.payment_status === 'Verified').length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-dgt-orange">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Pending</h3>
                        <p className="text-3xl font-bold text-dgt-dark">{orders.filter(o => o.payment_status === 'Pending').length}</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 border-l-4 border-l-purple-500">
                        <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-2">Total Value (฿)</h3>
                        <p className="text-3xl font-bold text-dgt-dark">
                            {orders.filter(o => o.payment_status === 'Verified').reduce((sum, o) => sum + Number(o.total_amount), 0).toLocaleString()}
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

                    {/* Main Orders Table */}
                    <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                            <h2 className="text-xl font-semibold text-dgt-dark">Recent Pre-Orders</h2>
                            <button
                                onClick={() => setIsScannerOpen(true)}
                                className="bg-dgt-dark hover:bg-black text-white px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fillRule="evenodd" d="M3 4a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 1v1h1V5H5zm0 7a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1H5a1 1 0 01-1-1v-3zm1 1v1h1v-1H6zm7-9a1 1 0 011-1h3a1 1 0 011 1v3a1 1 0 01-1 1h-3a1 1 0 01-1-1V4zm2 1v1h1V5h-1zm-2 7a1 1 0 011-1h1a1 1 0 011 1v1a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1zm2 2a1 1 0 011-1h1a1 1 0 011 1v1a1 1 0 01-1 1h-1a1 1 0 01-1-1v-1z" clipRule="evenodd" />
                                </svg>
                                Scan QR Ticket
                            </button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse whitespace-nowrap">
                                <thead>
                                    <tr className="bg-white text-gray-500 text-sm border-b">
                                        <th className="py-4 px-6 font-medium">Order ID</th>
                                        <th className="py-4 px-6 font-medium">Student (Demo)</th>
                                        <th className="py-4 px-6 font-medium">Total (฿)</th>
                                        <th className="py-4 px-6 font-medium">Method</th>
                                        <th className="py-4 px-6 font-medium">Status</th>
                                        <th className="py-4 px-6 font-medium">Delivery</th>
                                        <th className="py-4 px-6 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 text-sm">
                                    {orders.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="py-8 text-center text-gray-500">No orders found.</td>
                                        </tr>
                                    ) : (
                                        orders.map(order => (
                                            <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                                                <td className="py-4 px-6 text-gray-900 font-mono text-xs">{order.id.slice(0, 8)}...</td>
                                                <td className="py-4 px-6 text-gray-600">
                                                    {order.Customers ? `${order.Customers.student_id} - ${order.Customers.first_name}` : 'Unknown'}
                                                </td>
                                                <td className="py-4 px-6 text-gray-900 font-medium">{order.total_amount}</td>
                                                <td className="py-4 px-6 text-gray-600">{order.delivery_method}</td>
                                                <td className="py-4 px-6">
                                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${order.payment_status === 'Verified' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                                        }`}>
                                                        {order.payment_status}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6">
                                                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-semibold ${order.delivery_status === 'Delivered' ? 'bg-dgt-blue text-white' : 'bg-gray-100 text-gray-700'}`}>
                                                        {order.delivery_status || 'Pending'}
                                                    </span>
                                                </td>
                                                <td className="py-4 px-6 text-right space-x-2">
                                                    <button
                                                        onClick={() => setSelectedSlip(order.slip_url)}
                                                        className="text-dgt-blue hover:underline font-medium"
                                                        disabled={!order.slip_url}
                                                    >
                                                        View Slip
                                                    </button>
                                                    {order.payment_status === 'Pending' && (
                                                        <button
                                                            onClick={() => handleApprove(order)}
                                                            className="bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors"
                                                        >
                                                            Approve
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => handleDelete(order.id)}
                                                        className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg font-medium transition-colors"
                                                    >
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Size Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
                            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
                                <h2 className="text-xl font-semibold text-dgt-dark">Production Summary</h2>
                                <p className="text-xs text-gray-500 mt-1">Based on Verified orders only</p>
                            </div>
                            <div className="p-6">
                                <div className="space-y-4">
                                    {summary.length === 0 ? (
                                        <p className="text-gray-500 text-sm text-center py-4">No verified data to summarize.</p>
                                    ) : (
                                        summary.map((item, i) => (
                                            <div key={i} className="flex justify-between items-center">
                                                <span className="font-semibold text-dgt-blue bg-dgt-light px-3 py-1 rounded-lg">Size {item.size}</span>
                                                <span className="text-lg font-bold text-gray-700">{item.total_quantity} pcs</span>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <QRScannerModal
                isOpen={isScannerOpen}
                onClose={() => setIsScannerOpen(false)}
                onScanSuccess={() => {
                    setIsScannerOpen(false);
                    fetchData();
                }}
            />

            {/* Slip Image Modal */}
            {selectedSlip && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedSlip(null)}>
                    <div className="relative max-w-3xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center p-4 border-b">
                            <h3 className="font-semibold text-lg">Payment Slip</h3>
                            <button onClick={() => setSelectedSlip(null)} className="text-gray-500 hover:text-gray-800 p-1">✕</button>
                        </div>
                        <div className="p-4 bg-gray-100 flex justify-center items-center min-h-[300px]">
                            <img src={selectedSlip} alt="Payment Slip" className="max-h-[70vh] object-contain rounded-lg shadow-sm" />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
