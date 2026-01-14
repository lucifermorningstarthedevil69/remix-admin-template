import { Order } from '../lib/supabase';
import { Clock, CheckCircle, Package, Utensils, XCircle } from 'lucide-react';

interface OrdersListProps {
  orders: Order[];
  onUpdateStatus?: (orderId: string, status: string) => void;
  isAdmin?: boolean;
}

export default function OrdersList({ orders, onUpdateStatus, isAdmin = false }: OrdersListProps) {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'confirmed':
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case 'preparing':
        return <Utensils className="w-5 h-5 text-orange-500" />;
      case 'ready':
        return <Package className="w-5 h-5 text-green-500" />;
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Clock className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'confirmed':
        return 'bg-blue-100 text-blue-700';
      case 'preparing':
        return 'bg-orange-100 text-orange-700';
      case 'ready':
        return 'bg-green-100 text-green-700';
      case 'completed':
        return 'bg-green-200 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-lg shadow-md p-8 text-center">
        <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <p className="text-gray-600">No orders yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Orders</h2>
      {orders.map((order) => (
        <div
          key={order.id}
          className="bg-white rounded-lg shadow-md p-6 border border-gray-200"
        >
          <div className="flex justify-between items-start mb-4">
            <div className="flex-1">
              {isAdmin && order.user_profile && (
                <p className="text-sm text-gray-600 mb-1">
                  Customer: <span className="font-medium">{order.user_profile.full_name}</span>
                </p>
              )}
              <h3 className="text-lg font-bold text-gray-900">
                {order.menu_item?.name}
              </h3>
              <p className="text-gray-600 text-sm mt-1">
                Quantity: {order.quantity} × ₹{order.menu_item?.price}
              </p>
              {order.special_instructions && (
                <p className="text-gray-600 text-sm mt-2">
                  <span className="font-medium">Special Instructions:</span>{' '}
                  {order.special_instructions}
                </p>
              )}
              <p className="text-gray-500 text-xs mt-2">
                Order Date: {new Date(order.created_at).toLocaleString()}
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2">
                {getStatusIcon(order.status)}
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(
                    order.status
                  )}`}
                >
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
              <p className="text-lg font-bold text-orange-600">
                ₹{((order.menu_item?.price || 0) * order.quantity).toFixed(2)}
              </p>
            </div>
          </div>

          {isAdmin && onUpdateStatus && order.status !== 'completed' && order.status !== 'cancelled' && (
            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-200">
              {order.status === 'pending' && (
                <>
                  <button
                    onClick={() => onUpdateStatus(order.id, 'confirmed')}
                    className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => onUpdateStatus(order.id, 'cancelled')}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </>
              )}
              {order.status === 'confirmed' && (
                <button
                  onClick={() => onUpdateStatus(order.id, 'preparing')}
                  className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm"
                >
                  Start Preparing
                </button>
              )}
              {order.status === 'preparing' && (
                <button
                  onClick={() => onUpdateStatus(order.id, 'ready')}
                  className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"
                >
                  Mark as Ready
                </button>
              )}
              {order.status === 'ready' && (
                <button
                  onClick={() => onUpdateStatus(order.id, 'completed')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  Complete Order
                </button>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
