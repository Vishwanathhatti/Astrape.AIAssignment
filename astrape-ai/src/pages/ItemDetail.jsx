import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  Truck, 
  Shield, 
  RotateCcw,
  Plus,
  Minus,
  ArrowLeft
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { fetchItemById } from '../redux/slices/itemsSlice';
import { addToCartServer } from '../redux/slices/cartSlice';
import { useToast } from '@/hooks/use-toast';

const ItemDetail = () => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { toast } = useToast();
  
  const { currentItem, isLoading } = useSelector((state) => state.items);
  
  const item = currentItem || null;

  useEffect(() => {
    if (id) dispatch(fetchItemById(id));
  }, [id, dispatch]);

  const handleAddToCart = () => {
    if (!item || (typeof item.stock === 'number' && item.stock <= 0)) {
      toast({
        title: "Out of Stock",
        description: "This item is currently out of stock.",
        variant: "destructive",
      });
      return;
    }
    dispatch(addToCartServer({ itemId: item.id, quantity }));
    toast({
      title: "Added to Cart",
      description: `${quantity} ${item.name} added to your cart.`,
    });
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/cart');
  };

  const toggleWishlist = () => {
    setIsWishlisted(!isWishlisted);
    toast({
      title: isWishlisted ? "Removed from Wishlist" : "Added to Wishlist",
      description: isWishlisted 
        ? "Item removed from your wishlist." 
        : "Item added to your wishlist.",
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-4">
            <div className="aspect-square bg-muted animate-pulse rounded-lg"></div>
            <div className="grid grid-cols-4 gap-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg"></div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="h-8 bg-muted animate-pulse rounded"></div>
            <div className="h-4 bg-muted animate-pulse rounded w-3/4"></div>
            <div className="h-6 bg-muted animate-pulse rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <p className="text-muted-foreground mb-6">
            The product you're looking for doesn't exist or has been removed.
          </p>
          <Button onClick={() => navigate('/items')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  const galleryImages = Array.isArray(item.images) && item.images.length > 0 ? item.images : [item.image];
  const inStock = typeof item.stock === 'number' ? item.stock > 0 : true;
  const stockCount = typeof item.stock === 'number' ? item.stock : 10;

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
        <Button variant="ghost" size="sm" onClick={() => navigate('/items')}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-lg bg-muted">
            <img
              src={galleryImages[selectedImage]}
              alt={item.name}
              className="w-full h-full object-cover"
            />
          </div>
          
          <div className="grid grid-cols-4 gap-2">
            {galleryImages.map((image, index) => (
              <button
                key={index}
                onClick={() => setSelectedImage(index)}
                className={`aspect-square overflow-hidden rounded-lg border-2 transition-colors ${
                  selectedImage === index 
                    ? 'border-primary' 
                    : 'border-transparent hover:border-muted-foreground'
                }`}
              >
                <img
                  src={image}
                  alt={`${item.name} ${index + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <Badge variant="outline">{item.category}</Badge>
              {item.sku && <Badge variant="secondary">SKU: {item.sku}</Badge>}
            </div>
            
            <h1 className="text-3xl font-bold mb-2">{item.name}</h1>
            {item.brand && <p className="text-muted-foreground mb-4">by {item.brand}</p>}
            
            <div className="flex items-center space-x-2 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.floor(item.rating || 0)
                        ? 'text-yellow-400 fill-current'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-lg font-medium">{item.rating || 0}</span>
              <span className="text-muted-foreground">({item.reviews || 0} reviews)</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <span className="text-3xl font-bold text-primary">
                ${item.price}
              </span>
            </div>

            {item.description && <p className="text-muted-foreground">{item.description}</p>}
          </div>

          {/* Stock Status */}
          <div className="flex items-center space-x-2">
            {inStock ? (
              <>
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-green-600 font-medium">
                  In Stock ({stockCount} available)
                </span>
              </>
            ) : (
              <>
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-red-600 font-medium">Out of Stock</span>
              </>
            )}
          </div>

          {/* Quantity Selector */}
          <div className="flex items-center space-x-4">
            <span className="font-medium">Quantity:</span>
            <div className="flex items-center border rounded-lg">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                disabled={quantity <= 1}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <span className="px-4 py-2 font-medium">{quantity}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setQuantity(Math.min(stockCount, quantity + 1))}
                disabled={quantity >= stockCount}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              size="lg"
              className="flex-1 shadow-button"
              onClick={handleAddToCart}
              disabled={!inStock}
            >
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              className="flex-1"
              onClick={handleBuyNow}
              disabled={!inStock}
            >
              Buy Now
            </Button>
            
            <Button
              size="lg"
              variant="outline"
              onClick={toggleWishlist}
            >
              <Heart className={`h-5 w-5 ${isWishlisted ? 'fill-current text-red-500' : ''}`} />
            </Button>
          </div>

          {/* Features */}
          {Array.isArray(item.features) && item.features.length > 0 && (
            <Card className="p-4">
              <h3 className="font-semibold mb-3">Key Features</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {item.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-primary rounded-full"></div>
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Shipping Info */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="space-y-2">
              <Truck className="h-8 w-8 mx-auto text-primary" />
              <div>
                <p className="font-medium">Free Shipping</p>
                <p className="text-xs text-muted-foreground">Orders over $50</p>
              </div>
            </div>
            <div className="space-y-2">
              <RotateCcw className="h-8 w-8 mx-auto text-primary" />
              <div>
                <p className="font-medium">Easy Returns</p>
                <p className="text-xs text-muted-foreground">30-day policy</p>
              </div>
            </div>
            <div className="space-y-2">
              <Shield className="h-8 w-8 mx-auto text-primary" />
              <div>
                <p className="font-medium">Warranty</p>
                <p className="text-xs text-muted-foreground">2-year coverage</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Details Tabs */}
      <Tabs defaultValue="specifications" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="specifications">Specifications</TabsTrigger>
          <TabsTrigger value="reviews">Reviews ({item.reviews || 0})</TabsTrigger>
          <TabsTrigger value="shipping">Shipping & Returns</TabsTrigger>
        </TabsList>
        
        <TabsContent value="specifications" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Technical Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(item.specifications || {}).map(([key, value]) => (
                <div key={key} className="flex justify-between py-2 border-b">
                  <span className="font-medium">{key}:</span>
                  <span className="text-muted-foreground">{String(value)}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="reviews" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Customer Reviews</h3>
            <div className="text-center py-8">
              <p className="text-muted-foreground">Reviews feature coming soon!</p>
              <p className="text-sm text-muted-foreground mt-2">
                This product has {item.reviews || 0} reviews with an average rating of {item.rating || 0} stars.
              </p>
            </div>
          </Card>
        </TabsContent>
        
        <TabsContent value="shipping" className="space-y-4">
          <Card className="p-6">
            <h3 className="font-semibold mb-4">Shipping & Returns</h3>
            <div className="space-y-4 text-sm">
              <div>
                <h4 className="font-medium mb-2">Shipping Information</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Free standard shipping on orders over $50</li>
                  <li>• Express shipping available for $9.99</li>
                  <li>• Same-day delivery in select cities</li>
                  <li>• International shipping available</li>
                </ul>
              </div>
              
              <Separator />
              
              <div>
                <h4 className="font-medium mb-2">Return Policy</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• 30-day return window</li>
                  <li>• Items must be in original condition</li>
                  <li>• Free return shipping for defective items</li>
                  <li>• Refunds processed within 5-7 business days</li>
                </ul>
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ItemDetail;