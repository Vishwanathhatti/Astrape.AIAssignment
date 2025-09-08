import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
  } from '@/components/ui/dialog';
  import { Badge } from '@/components/ui/badge';
  import { Separator } from '@/components/ui/separator';
  import { Eye, Package, DollarSign, Archive, Tag } from 'lucide-react';
  
  const productStatusConfig = {
    active: { label: 'Active', color: 'bg-green-100 text-green-800' },
    draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
    out_of_stock: { label: 'Out of Stock', color: 'bg-red-100 text-red-800' },
  };
  
  const ProductViewDialog = ({ product, open, onOpenChange }) => {
    if (!product) return null;
  
    const formatCurrency = (amount) => {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(amount);
    };
  
    const statusInfo = productStatusConfig[product.status] || productStatusConfig.active;
  
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Product Details
            </DialogTitle>
          </DialogHeader>
  
          <div className="space-y-6">
            {/* Product Image and Basic Info */}
            <div className="flex flex-col md:flex-row gap-6">
              <div className="flex-shrink-0">
                {product.imageUrl ? (
                  <img 
                    src={product.imageUrl} 
                    alt={product.name}
                    className="w-full md:w-48 h-48 object-cover rounded-lg border"
                  />
                ) : (
                  <div className="w-full md:w-48 h-48 bg-muted rounded-lg border flex items-center justify-center">
                    <Package className="h-12 w-12 text-muted-foreground" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 space-y-3">
                <div>
                  <h2 className="text-2xl font-bold">{product.name}</h2>
                  <p className="text-muted-foreground font-mono text-sm">{product.sku}</p>
                </div>
                
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className={statusInfo.color}>
                    {statusInfo.label}
                  </Badge>
                  <Badge variant="outline">
                    <Tag className="h-3 w-3 mr-1" />
                    {product.category}
                  </Badge>
                </div>
                
                <div className="text-3xl font-bold text-primary">
                  {formatCurrency(product.price)}
                </div>
              </div>
            </div>
  
            <Separator />
  
            {/* Product Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <Archive className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{product.stock}</div>
                <div className="text-sm text-muted-foreground">Stock Available</div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{product.sales}</div>
                <div className="text-sm text-muted-foreground">Total Sales</div>
              </div>
              
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <DollarSign className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <div className="text-2xl font-bold">{formatCurrency(product.price * product.sales)}</div>
                <div className="text-sm text-muted-foreground">Revenue Generated</div>
              </div>
            </div>
  
            <Separator />
  
            {/* Product Description */}
            <div>
              <h3 className="font-semibold mb-2">Product Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {product.description || 'No description available for this product.'}
              </p>
            </div>
  
            <Separator />
  
            {/* Additional Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Product Information</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Product ID:</span>
                    <span className="font-mono">#{product.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Category:</span>
                    <span>{product.category}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Status:</span>
                    <Badge variant="secondary" className={`${statusInfo.color} text-xs`}>
                      {statusInfo.label}
                    </Badge>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold mb-2">Stock & Sales</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Current Stock:</span>
                    <span className={product.stock === 0 ? 'text-red-600 font-medium' : 'font-medium'}>
                      {product.stock} units
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Units Sold:</span>
                    <span className="font-medium">{product.sales}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Revenue:</span>
                    <span className="font-medium">{formatCurrency(product.price * product.sales)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    );
  };
  
  export default ProductViewDialog;