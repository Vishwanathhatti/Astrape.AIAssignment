import { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Package } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { fetchCart, addToCartServer, updateCartItemServer, removeCartItemServer, clearCartServer } from '../redux/slices/cartSlice';
import { createOrder } from '../redux/slices/ordersSlice';
import { useToast } from '@/hooks/use-toast';

const Cart = () => {
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const { items, totalQuantity, totalAmount, isLoading } = useSelector((state) => state.cart);
  const { isAuthenticated, user } = useSelector((state) => state.auth);

  // Fetch cart data when component mounts and user is authenticated
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  const handleUpdateQuantity = (id, newQuantity) => {
    if (newQuantity <= 0) {
      handleRemoveItem(id);
      return;
    }
    dispatch(updateCartItemServer({ itemId: id, quantity: newQuantity }));
  };

  const handleRemoveItem = (id) => {
    dispatch(removeCartItemServer(id));
    toast({
      title: "Item Removed",
      description: "Item has been removed from your cart.",
    });
  };

  const handleClearCart = () => {
    dispatch(clearCartServer());
    toast({
      title: "Cart Cleared",
      description: "All items have been removed from your cart.",
    });
  };

  const handleApplyPromo = () => {
    const validCodes = {
      'SAVE10': { discount: 0.10, description: '10% off your order' },
      'FREESHIP': { discount: 0, description: 'Free shipping', freeShipping: true },
      'WELCOME20': { discount: 0.20, description: '20% off for new customers' },
    };

    if (validCodes[promoCode.toUpperCase()]) {
      setAppliedPromo({
        code: promoCode.toUpperCase(),
        ...validCodes[promoCode.toUpperCase()]
      });
      toast({
        title: "Promo Code Applied",
        description: validCodes[promoCode.toUpperCase()].description,
      });
    } else {
      toast({
        title: "Invalid Promo Code",
        description: "The promo code you entered is not valid.",
        variant: "destructive",
      });
    }
    setPromoCode('');
  };

  const handlePlaceOrder = async () => {
    if (!isAuthenticated) {
      toast({
        title: "Please Sign In",
        description: "You need to sign in to place an order.",
        variant: "destructive",
      });
      navigate('/login');
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Empty Cart",
        description: "Your cart is empty. Add some items before placing an order.",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsPlacingOrder(true);
      
      // Create order - backend will automatically use user's default address
      const result = await dispatch(createOrder({})).unwrap();
      
      toast({
        title: "Order Placed Successfully!",
        description: `Order #${result._id || result.id} has been created.`,
      });
      
      // Clear the cart after successful order
      dispatch(clearCartServer());
      
    } catch (error) {
      console.error('Order creation error:', error);
      
      // Handle error object or string
      const errorMessage = typeof error === 'object' ? error.message : error;
      const errorCode = typeof error === 'object' ? error.code : null;
      
      // Check if the error is about missing default address
      if (errorCode === 'NO_DEFAULT_ADDRESS' || errorMessage?.includes("No default address found")) {
        toast({
          title: "Address Required",
          description: "Please add a default address before placing an order.",
          variant: "destructive",
        });
        // Redirect to address page
        navigate('/address');
      } else {
        toast({
          title: "Order Failed",
          description: errorMessage || "Failed to place order. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      setIsPlacingOrder(false);
    }
  };

  const calculateDiscount = () => {
    return appliedPromo ? totalAmount * appliedPromo.discount : 0;
  };

  const calculateShippingCost = () => {
    if (appliedPromo?.freeShipping || totalAmount > 50) {
      return 0;
    }
    return 9.99;
  };

  const calculateFinalTotal = () => {
    const discount = calculateDiscount();
    const shipping = calculateShippingCost();
    return totalAmount - discount + shipping;
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
            <Package className="h-8 w-8 text-muted-foreground animate-spin" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Loading your cart...</h2>
          <p className="text-muted-foreground">
            Please wait while we fetch your cart items.
          </p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto bg-muted rounded-full flex items-center justify-center mb-4">
            <ShoppingBag className="h-8 w-8 text-muted-foreground" />
          </div>
          <h2 className="text-2xl font-bold mb-2">Your cart is empty</h2>
          <p className="text-muted-foreground mb-6">
            Add some products to your cart to get started.
          </p>
          <Button asChild className="shadow-button">
            <Link to="/items">
              Continue Shopping
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Shopping Cart</h1>
        <p className="text-muted-foreground">
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'} in your cart
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Cart Items</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={handleClearCart}
              className="text-destructive hover:text-destructive"
            >
              <span className="flex items-center">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Cart
              </span>
            </Button>
          </div>

          <div className="space-y-4">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-6">
                  <div className="flex items-start space-x-4">
                    {/* Product Image */}
                    <div className="flex-shrink-0">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                    </div>

                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <Link 
                            to={`/items/${item.id}`}
                            className="text-lg font-semibold hover:text-primary transition-colors line-clamp-1"
                          >
                            {item.name}
                          </Link>
                          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {item.description}
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <Badge variant="outline" className="text-xs">
                              {item.category}
                            </Badge>
                          </div>
                        </div>

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveItem(item.id)}
                          className="text-destructive hover:text-destructive ml-4"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Quantity and Price */}
                      <div className="flex items-center justify-between mt-4">
                        <div className="flex items-center space-x-3">
                          <span className="text-sm font-medium">Quantity:</span>
                          <div className="flex items-center border rounded-lg">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                            >
                              <Minus className="h-4 w-4" />
                            </Button>
                            <span className="px-3 py-1 font-medium min-w-[3rem] text-center">
                              {item.quantity}
                            </span>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="text-right">
                          <div className="text-lg font-bold text-primary">
                            ${item.totalPrice.toFixed(2)}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            ${item.price} each
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Continue Shopping */}
          <div className="pt-4">
            <Button variant="outline" asChild>
              <Link to="/items">
                Continue Shopping
              </Link>
            </Button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="space-y-6">
          {/* Promo Code */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Promo Code</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  placeholder="Enter promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="flex-1"
                />
                <Button 
                  onClick={handleApplyPromo}
                  disabled={!promoCode.trim()}
                >
                  Apply
                </Button>
              </div>
              
              {appliedPromo && (
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border">
                  <div>
                    <p className="font-medium text-green-800">{appliedPromo.code}</p>
                    <p className="text-sm text-green-600">{appliedPromo.description}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setAppliedPromo(null)}
                    className="text-green-700 hover:text-green-800"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <div className="text-xs text-muted-foreground">
                <p className="mb-1">Try these codes:</p>
                <p>• SAVE10 - 10% off</p>
                <p>• FREESHIP - Free shipping</p>
                <p>• WELCOME20 - 20% off</p>
              </div>
            </CardContent>
          </Card>

          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal ({totalQuantity} items)</span>
                  <span>${totalAmount.toFixed(2)}</span>
                </div>
                
                {appliedPromo && appliedPromo.discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({appliedPromo.code})</span>
                    <span>-${calculateDiscount().toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>
                    {calculateShippingCost() === 0 ? (
                      <span className="text-green-600">Free</span>
                    ) : (
                      `$${calculateShippingCost().toFixed(2)}`
                    )}
                  </span>
                </div>
                
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Tax</span>
                  <span>Calculated at checkout</span>
                </div>
              </div>
              
              <Separator />
              
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>${calculateFinalTotal().toFixed(2)}</span>
              </div>
              
              <Button 
                className="w-full shadow-button" 
                size="lg"
                onClick={handlePlaceOrder}
                disabled={isPlacingOrder || items.length === 0}
              >
                {isPlacingOrder ? (
                  <span className="flex items-center">
                    <Package className="mr-2 h-4 w-4 animate-spin" />
                    Placing Order...
                  </span>
                ) : (
                  <span className="flex items-center">
                    Place Order
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </span>
                )}
              </Button>
              
              {!isAuthenticated && (
                <p className="text-xs text-center text-muted-foreground">
                  You'll need to sign in to complete your purchase
                </p>
              )}
              
              <div className="text-xs text-center text-muted-foreground">
                <p>Free shipping on orders over $50</p>
                <p>30-day return policy • Secure checkout</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Cart;