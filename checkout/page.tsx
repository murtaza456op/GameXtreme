'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCart } from '@/hooks/useCart'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import { CreditCard, MapPin, User } from 'lucide-react'

export default function CheckoutPage() {
  const { items, getCartTotal, clearCart, updateQuantity } = useCart()
  const { user } = useAuth()
  const router = useRouter()
  
  const [loading, setLoading] = useState(false)
  const [orderData, setOrderData] = useState({
    firstName: '',
    lastName: '',
    email: user?.email || '',
    address: '',
    city: '',
    postalCode: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setOrderData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) {
      router.push('/auth')
      return
    }

    setLoading(true)

    try {
      // Create order in Supabase
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert([
          {
            user_id: user.id,
            total: getCartTotal() * 1.08, // Including tax
            status: 'pending',
          }
        ])
        .select()
        .single()

      if (orderError) throw orderError

      // Create order items
      const orderItems = items.map(item => ({
        order_id: order.id,
        product_id: item.product.id,
        quantity: item.quantity,
        price: item.product.price
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw itemsError

      // Clear cart and redirect
      clearCart()
      router.push(`/order-success/${order.id}`)
    } catch (error) {
      console.error('Error creating order:', error)
      alert('There was an error processing your order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-black to-gray-900 flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <h1 className="text-3xl font-bold text-white mb-4">Cart is empty</h1>
          <Button onClick={() => router.push('/shop')}>
            Continue Shopping
          </Button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
              Checkout
            </span>
          </h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Checkout Form */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Personal Information */}
              <Card className="bg-gradient-to-br from-gray-900 to-black border border-cyan-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center text-cyan-400">
                    <User className="mr-2" size={20} />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      name="firstName"
                      placeholder="First Name"
                      value={orderData.firstName}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                    <Input
                      name="lastName"
                      placeholder="Last Name"
                      value={orderData.lastName}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                  </div>
                  <Input
                    name="email"
                    type="email"
                    placeholder="Email"
                    value={orderData.email}
                    onChange={handleInputChange}
                    className="bg-black border-cyan-500/30"
                    required
                  />
                </CardContent>
              </Card>

              {/* Shipping Address */}
              <Card className="bg-gradient-to-br from-gray-900 to-black border border-cyan-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center text-cyan-400">
                    <MapPin className="mr-2" size={20} />
                    Shipping Address
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    name="address"
                    placeholder="Street Address"
                    value={orderData.address}
                    onChange={handleInputChange}
                    className="bg-black border-cyan-500/30"
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      name="city"
                      placeholder="City"
                      value={orderData.city}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                    <Input
                      name="postalCode"
                      placeholder="Postal Code"
                      value={orderData.postalCode}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Payment Information */}
              <Card className="bg-gradient-to-br from-gray-900 to-black border border-cyan-500/20">
                <CardHeader>
                  <CardTitle className="flex items-center text-cyan-400">
                    <CreditCard className="mr-2" size={20} />
                    Payment Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    name="cardNumber"
                    placeholder="Card Number"
                    value={orderData.cardNumber}
                    onChange={handleInputChange}
                    className="bg-black border-cyan-500/30"
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      name="expiryDate"
                      placeholder="MM/YY"
                      value={orderData.expiryDate}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                    <Input
                      name="cvv"
                      placeholder="CVV"
                      value={orderData.cvv}
                      onChange={handleInputChange}
                      className="bg-black border-cyan-500/30"
                      required
                    />
                  </div>
                </CardContent>
              </Card>
            </form>
          </motion.div>

          {/* Order Summary */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-gradient-to-br from-gray-900 to-black border border-cyan-500/20 sticky top-24">
              <CardHeader>
                <CardTitle className="text-cyan-400">Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {items.map(item => (
                  <div key={item.product.id} className="flex justify-between items-center">
                    <div>
                      <p className="text-white font-medium">{item.product.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-gray-400 text-sm">Qty:</span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          >
                            -
                          </Button>
                          <Input
                            type="number"
                            min={1}
                            value={item.quantity}
                            onChange={(e) =>
                              updateQuantity(item.product.id, parseInt(e.target.value) || 1)
                            }
                            className="w-16 text-center bg-black border-cyan-500/30"
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          >
                            +
                          </Button>
                        </div>
                      </div>
                    </div>
                    <p className="text-cyan-400 font-bold">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
                
                <div className="border-t border-cyan-500/20 pt-4 space-y-2">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span>${getCartTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Tax</span>
                    <span>${(getCartTotal() * 0.08).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-white">
                    <span>Total</span>
                    <span className="text-cyan-400">
                      ${(getCartTotal() * 1.08).toFixed(2)}
                    </span>
                  </div>
                </div>

                <Button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-purple-500 hover:from-cyan-600 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-700"
                >
                  {loading ? 'Processing...' : 'Complete Order'}
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
