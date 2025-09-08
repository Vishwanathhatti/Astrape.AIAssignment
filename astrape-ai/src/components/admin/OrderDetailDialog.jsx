import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Package, Truck, CheckCircle, Clock, XCircle } from 'lucide-react';

const statusConfig = {
  Pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800', icon: Clock },
  Shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-800', icon: Truck },
  Delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800', icon: CheckCircle },
  Cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-800', icon: XCircle },
};

// Helper function to get order items from the order data
const getOrderItems = (order) => {
  if (!order || !order.items) return [];
  
  return order.items.map(item => ({
    id: item.item?._id || item.item?.id || item.item,
    name: item.item?.name || 'Unknown Item',
    quantity: item.quantity,
    price: item.price,
    image: item.item?.image || null
  }));
};

const OrderDetailDialog = ({ order, open, onOpenChange, onStatusChange }) => {
  const [selectedStatus, setSelectedStatus] = useState(order?.status || '');

  if (!order) return null;

  // Ensure user is properly handled
  const userData = order.user && typeof order.user === 'object' ? order.user : null;

  // Get order items from the actual order data
  const orderItems = getOrderItems(order);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleStatusUpdate = () => {
    if (selectedStatus !== order.status) {
      onStatusChange(order.id, selectedStatus);
    }
  };

  const statusInfo = statusConfig[order.status] || statusConfig.Pending;
  const StatusIcon = statusInfo.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Order Details - #{order.id || order._id}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Status */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <StatusIcon className="h-5 w-5" />
              <Badge variant="secondary" className={statusInfo.color}>
                {statusInfo.label}
              </Badge>
            </div>
            <div className="flex items-center gap-2">
              <Select value={selectedStatus} onValueChange={setSelectedStatus}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(statusConfig).map(([status, config]) => (
                    <SelectItem key={status} value={status}>
                      {config.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedStatus !== order.status && (
                <Button onClick={handleStatusUpdate} size="sm">
                  Update Status
                </Button>
              )}
            </div>
          </div>

          <Separator />

          {/* Customer Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <h3 className="font-semibold mb-2">Customer Information</h3>
              <p className="text-sm">
                <span className="font-medium">Name:</span> {userData?.name || 'N/A'}
              </p>
              <p className="text-sm">
                <span className="font-medium">Email:</span> {userData?.email || 'N/A'}
              </p>
              <p className="text-sm">
                <span className="font-medium">Customer ID:</span> {userData?._id || (typeof order.user === 'string' ? order.user : 'N/A')}
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-2">Order Information</h3>
              <p className="text-sm">
                <span className="font-medium">Order ID:</span> {order.id || order._id}
              </p>
              <p className="text-sm">
                <span className="font-medium">Order Date:</span> {formatDate(order.createdAt || order.date)}
              </p>
              <p className="text-sm">
                <span className="font-medium">Total Items:</span> {orderItems.length}
              </p>
            </div>
          </div>

          <Separator />

          {/* Shipping Address */}
          <div>
            <h3 className="font-semibold mb-2">Shipping Address</h3>
            <div className="text-sm text-muted-foreground">
              {order.shippingAddress && typeof order.shippingAddress === 'object' ? (
                <>
                  <p><span className="font-medium">Name:</span> {order.shippingAddress.fullName || 'N/A'}</p>
                  <p><span className="font-medium">Address:</span> {order.shippingAddress.street || 'N/A'}</p>
                  <p><span className="font-medium">City:</span> {order.shippingAddress.city || 'N/A'}, {order.shippingAddress.state || 'N/A'} {order.shippingAddress.postalCode || 'N/A'}</p>
                  <p><span className="font-medium">Country:</span> {order.shippingAddress.country || 'N/A'}</p>
                  <p><span className="font-medium">Phone:</span> {order.shippingAddress.phone || 'N/A'}</p>
                </>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <p className="text-yellow-800">
                    <span className="font-medium">⚠️ No shipping address recorded</span>
                  </p>
                  <p className="text-yellow-700 text-xs mt-1">
                    This order was placed without a shipping address or the address data is missing.
                  </p>
                </div>
              )}
            </div>
          </div>

          <Separator />

          {/* Order Items */}
          <div>
            <h3 className="font-semibold mb-4">Order Items</h3>
            <div className="space-y-3">
              {orderItems.length > 0 ? (
                orderItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 p-3 border rounded-lg">
                    {item.image && (
                      <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-16 h-16 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{formatCurrency(item.price)}</p>
                      <p className="text-sm text-muted-foreground">
                        {formatCurrency(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-muted-foreground">No items found in this order</p>
              )}
            </div>
          </div>

          <Separator />

          {/* Order Summary */}
          <div className="bg-muted/50 p-4 rounded-lg">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total Amount</span>
              <span className="text-lg font-bold">{formatCurrency(order.totalAmount || order.total || 0)}</span>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderDetailDialog;