import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { 
  Plus, 
  MapPin, 
  Edit, 
  Trash2, 
  Star,
  Home,
  Building2,
  Briefcase
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { 
  fetchAddresses, 
  createAddress, 
  updateAddress, 
  deleteAddress, 
  clearError 
} from '../redux/slices/addressSlice';

const addressSchema = z.object({
  type: z.enum(['home', 'work', 'other']),
  fullName: z.string().min(2, 'Full name is required'),
  phone: z.string().min(10, 'Valid phone number is required'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(5, 'Valid postal code is required'),
  country: z.string().min(2, 'Country is required'),
  isDefault: z.boolean().optional(),
});

const Address = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);
  const [deleteAddressId, setDeleteAddressId] = useState(null);
  
  const dispatch = useDispatch();
  const { toast } = useToast();
  
  const { addresses, defaultAddress, isLoading, error } = useSelector((state) => state.address);
  
  const { register, handleSubmit, formState: { errors }, reset, setValue, watch } = useForm({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      type: 'home',
      isDefault: false,
    }
  });

  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast({
        title: "Error",
        description: error,
        variant: "destructive",
      });
      dispatch(clearError());
    }
  }, [error, toast, dispatch]);

  const onSubmit = async (data) => {
    try {
      if (editingAddress) {
        await dispatch(updateAddress({ id: editingAddress.id, addressData: data })).unwrap();
        toast({
          title: "Address Updated",
          description: "Your address has been updated successfully.",
        });
      } else {
        await dispatch(createAddress(data)).unwrap();
        toast({
          title: "Address Added",
          description: "Your new address has been added successfully.",
        });
      }
      reset();
      setIsDialogOpen(false);
      setEditingAddress(null);
    } catch (error) {
      toast({
        title: "Error",
        description: error || "Failed to save address",
        variant: "destructive",
      });
    }
  };

  const handleEditAddress = (address) => {
    setEditingAddress(address);
    setValue('type', address.type);
    setValue('fullName', address.fullName);
    setValue('phone', address.phone);
    setValue('street', address.street);
    setValue('city', address.city);
    setValue('state', address.state);
    setValue('postalCode', address.postalCode);
    setValue('country', address.country);
    setValue('isDefault', address.isDefault);
    setIsDialogOpen(true);
  };

  const handleDeleteAddress = async (addressId) => {
    try {
      await dispatch(deleteAddress(addressId)).unwrap();
      toast({
        title: "Address Deleted",
        description: "Address has been removed successfully.",
      });
      setDeleteAddressId(null);
    } catch (error) {
      toast({
        title: "Error",
        description: error || "Failed to delete address",
        variant: "destructive",
      });
    }
  };

  const handleSetDefault = async (addressId) => {
    try {
      // Find the address to get its current data
      const address = addresses.find(addr => addr.id === addressId);
      if (!address) {
        throw new Error("Address not found");
      }
      
      // Update the address with isDefault: true
      await dispatch(updateAddress({ 
        id: addressId, 
        addressData: { ...address, isDefault: true } 
      })).unwrap();
      
      toast({
        title: "Default Address Set",
        description: "Default address has been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error || "Failed to set default address",
        variant: "destructive",
      });
    }
  };

  const getAddressTypeInfo = (type) => {
    switch (type) {
      case 'home':
        return { icon: Home, label: 'Home', color: 'bg-blue-100 text-blue-800' };
      case 'work':
        return { icon: Building2, label: 'Work', color: 'bg-green-100 text-green-800' };
      case 'other':
        return { icon: Briefcase, label: 'Other', color: 'bg-gray-100 text-gray-800' };
      default:
        return { icon: MapPin, label: 'Address', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const onValueChange = (field, value) => {
    setValue(field, value);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Address Book</h1>
            <p className="text-muted-foreground">
              Manage your delivery addresses for faster checkout
            </p>
          </div>
          
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger>
              <Button 
                className="shadow-button"
                onClick={() => {
                  reset();
                  setEditingAddress(null);
                }}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Address
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingAddress ? 'Edit Address' : 'Add New Address'}
                </DialogTitle>
                <DialogDescription>
                  {editingAddress 
                    ? 'Update your address information below.' 
                    : 'Add a new address to your address book.'
                  }
                </DialogDescription>
              </DialogHeader>
              
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                {/* Address Type */}
                <div className="space-y-2">
                  <Label htmlFor="type">Address Type</Label>
                  <Select 
                    value={watch('type')} 
                    onValueChange={(value) => onValueChange('type', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select address type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="home">Home</SelectItem>
                      <SelectItem value="work">Work</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.type && (
                    <p className="text-sm text-destructive">{errors.type.message}</p>
                  )}
                </div>

                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input
                    id="fullName"
                    {...register('fullName')}
                    placeholder="Enter full name"
                  />
                  {errors.fullName && (
                    <p className="text-sm text-destructive">{errors.fullName.message}</p>
                  )}
                </div>

                {/* Phone */}
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    {...register('phone')}
                    placeholder="Enter phone number"
                  />
                  {errors.phone && (
                    <p className="text-sm text-destructive">{errors.phone.message}</p>
                  )}
                </div>

                {/* Address Line 1 */}
                <div className="space-y-2">
                  <Label htmlFor="street">Street Address</Label>
                  <Input
                    id="street"
                    {...register('street')}
                    placeholder="Street address, P.O. box, company name"
                  />
                  {errors.street && (
                    <p className="text-sm text-destructive">{errors.street.message}</p>
                  )}
                </div>


                {/* City, State, ZIP */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      {...register('city')}
                      placeholder="City"
                    />
                    {errors.city && (
                      <p className="text-sm text-destructive">{errors.city.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      {...register('state')}
                      placeholder="State"
                    />
                    {errors.state && (
                      <p className="text-sm text-destructive">{errors.state.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="postalCode">Postal Code</Label>
                    <Input
                      id="postalCode"
                      {...register('postalCode')}
                      placeholder="Postal Code"
                    />
                    {errors.postalCode && (
                      <p className="text-sm text-destructive">{errors.postalCode.message}</p>
                    )}
                  </div>
                </div>

                {/* Country */}
                <div className="space-y-2">
                  <Label htmlFor="country">Country</Label>
                  <Input
                    id="country"
                    {...register('country')}
                    placeholder="Country"
                  />
                  {errors.country && (
                    <p className="text-sm text-destructive">{errors.country.message}</p>
                  )}
                </div>

                {/* Default Address */}
                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="isDefault"
                    {...register('isDefault')}
                    className="rounded border-gray-300"
                  />
                  <Label htmlFor="isDefault">Set as default address</Label>
                </div>

                {/* Form Actions */}
                <div className="flex justify-end space-x-3 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsDialogOpen(false);
                      setEditingAddress(null);
                      reset();
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" className="shadow-button">
                    {editingAddress ? 'Update Address' : 'Add Address'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Addresses List */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-lg"></div>
            ))}
          </div>
        ) : addresses.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <MapPin className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">No addresses found</h3>
              <p className="text-muted-foreground mb-6">
                Add your first address to get started with faster checkout.
              </p>
              <Button 
                className="shadow-button"
                onClick={() => setIsDialogOpen(true)}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Your First Address
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {addresses.map((address) => {
              const typeInfo = getAddressTypeInfo(address.type);
              const IconComponent = typeInfo.icon;
              
              return (
                <Card key={address.id} className="relative hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <IconComponent className="h-5 w-5 text-muted-foreground" />
                        <CardTitle className="text-lg">{typeInfo.label}</CardTitle>
                        {address.isDefault && (
                          <Badge className="bg-primary">
                            <Star className="h-3 w-3 mr-1" />
                            Default
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditAddress(address)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteAddressId(address.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-3">
                    <div>
                      <p className="font-medium">{address.fullName}</p>
                      <p className="text-muted-foreground">{address.phone}</p>
                    </div>
                    
                    <div className="text-sm text-muted-foreground">
                      <p>{address.street}</p>
                      <p>{address.city}, {address.state} {address.postalCode}</p>
                      <p>{address.country}</p>
                    </div>
                    
                    {!address.isDefault && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSetDefault(address.id)}
                        className="w-full"
                      >
                        <Star className="h-4 w-4 mr-2" />
                        Set as Default
                      </Button>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={!!deleteAddressId} onOpenChange={() => setDeleteAddressId(null)}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Address</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this address? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={() => setDeleteAddressId(null)}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleDeleteAddress(deleteAddressId)}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
};

export default Address;
