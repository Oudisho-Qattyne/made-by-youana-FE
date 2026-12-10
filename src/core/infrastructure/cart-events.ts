/**
 * Cross-module "add this to my cart" request. Catalog raises it; the cart
 * module listens. Keeps the modules independent while still giving the
 * storefront one-click add-to-cart.
 */
export const ADD_TO_CART_EVENT = 'mby:cart:add'

export interface AddToCartDetail {
  id: number
  name: string
  slug: string
  price: number
  stock: number
  coverImage: string | null
}

export function requestAddToCart(detail: AddToCartDetail): void {
  window.dispatchEvent(new CustomEvent<AddToCartDetail>(ADD_TO_CART_EVENT, { detail }))
}
