import { useState, useEffect } from 'react';
import { supabase, MenuItem, Order } from '../lib/supabase';
import { ShoppingBag, Search, Filter } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import OrdersList from './OrdersList';

export default function UserDashboard() {
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [filteredItems, setFilteredItems] = useState<MenuItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<'menu' | 'orders'>('menu');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [orderingItem, setOrderingItem] = useState<string | null>(null);

  useEffect(() => {
    if (activeTab === 'menu') {
      fetchMenuItems();
    } else {
      fetchOrders();
    }
  }, [activeTab]);

  useEffect(() => {
    filterItems();
  }, [menuItems, selectedCategory, searchQuery]);

  const fetchMenuItems = async () => {
    setLoading(true);
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('is_available', true)
      .gte('date', today)
      .order('date', { ascending: true });

    if (!error && data) {
      setMenuItems(data);
    }
    setLoading(false);
  };

  const fetchOrders = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select(`
        *,
        menu_item:menu_items(*)
      `)
      .eq('user_id', user?.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setOrders(data as Order[]);
    }
    setLoading(false);
  };

  const filterItems = () => {
    let filtered = menuItems;

    if (selectedCategory !== 'all') {
      filtered = filtered.filter((item) => item.category === selectedCategory);
    }

    if (searchQuery) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredItems(filtered);
  };

  const placeOrder = async (menuItemId: string, quantity: number, instructions: string) => {
    if (!user) return;

    const { error } = await supabase.from('orders').insert([
      {
        user_id: user.id,
        menu_item_id: menuItemId,
        quantity,
        special_instructions: instructions || null,
        status: 'pending',
      },
    ]);

    if (!error) {
      setOrderingItem(null);
      alert('Order placed successfully!');
      setActiveTab('orders');
    }
  };

  const categories = ['all', 'breakfast', 'lunch', 'snacks', 'dinner'];

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        <button
          onClick={() => setActiveTab('menu')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'menu'
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <Filter className="w-5 h-5" />
          Menu
        </button>
        <button
          onClick={() => setActiveTab('orders')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'orders'
              ? 'bg-orange-500 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          <ShoppingBag className="w-5 h-5" />
          My Orders
        </button>
      </div>

      {activeTab === 'menu' && (
        <div>
          <div className="mb-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for dishes..."
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-colors ${
                    selectedCategory === category
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <p className="text-center py-8 text-gray-600">Loading menu...</p>
          ) : filteredItems.length === 0 ? (
            <div className="bg-white rounded-lg shadow-md p-8 text-center">
              <p className="text-gray-600">No items available</p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200 hover:shadow-lg transition-shadow"
                >
                  {item.image_url && (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1">
                        <h3 className="font-bold text-lg text-gray-900">{item.name}</h3>
                        <span className="inline-block bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-medium mt-1 capitalize">
                          {item.category}
                        </span>
                      </div>
                      <span className="text-lg font-bold text-orange-600">₹{item.price}</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-3">{item.description}</p>
                    <p className="text-xs text-gray-500 mb-3">
                      Available on: {new Date(item.date).toLocaleDateString()}
                    </p>
                    <button
                      onClick={() => setOrderingItem(item.id)}
                      className="w-full bg-orange-500 text-white py-2 rounded-lg font-medium hover:bg-orange-600 transition-colors"
                    >
                      Order Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && <OrdersList orders={orders} isAdmin={false} />}

      {orderingItem && (
        <OrderForm
          menuItem={menuItems.find((item) => item.id === orderingItem)!}
          onClose={() => setOrderingItem(null)}
          onSubmit={placeOrder}
        />
      )}
    </div>
  );
}

interface OrderFormProps {
  menuItem: MenuItem;
  onClose: () => void;
  onSubmit: (menuItemId: string, quantity: number, instructions: string) => void;
}

function OrderForm({ menuItem, onClose, onSubmit }: OrderFormProps) {
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(menuItem.id, quantity, instructions);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Place Order</h2>

        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-bold text-lg text-gray-900">{menuItem.name}</h3>
          <p className="text-gray-600 text-sm mt-1">{menuItem.description}</p>
          <p className="text-orange-600 font-bold mt-2">₹{menuItem.price}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Quantity
            </label>
            <input
              type="number"
              min="1"
              value={quantity}
              onChange={(e) => setQuantity(parseInt(e.target.value))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Special Instructions (optional)
            </label>
            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              placeholder="Any special requests?"
            />
          </div>

          <div className="bg-gray-50 p-3 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="font-medium text-gray-700">Total:</span>
              <span className="text-xl font-bold text-orange-600">
                ₹{(menuItem.price * quantity).toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              className="flex-1 bg-orange-500 text-white py-3 rounded-lg font-medium hover:bg-orange-600 transition-colors"
            >
              Place Order
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-lg font-medium hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
