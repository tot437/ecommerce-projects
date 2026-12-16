import dayjs from 'dayjs';
import axios from 'axios';
import { formatMony } from '../../utils/mony.js';
import { DeliveryOptions } from './deliveryOptions.jsx';

function getDeliveryDateString(deliveryOption) {
  const daysToAdd =
    deliveryOption.deliveryDays ??
    (deliveryOption.priceCents === 0
      ? 7
      : deliveryOption.priceCents === 499
        ? 3
        : 1);

  return dayjs().add(daysToAdd, 'day').format('dddd, MMMM D');
}


export function OrderSummary({ cart = [], deliveryOptions = [], onDeliveryOptionChange, loadCart }) {
  return (
    <>
      <div className="order-summary">
        {deliveryOptions.length > 0 && cart.map((cartItem) => {
          const selectedDeliveryOption =
            deliveryOptions.find(
              (deliveryOption) => deliveryOption.id === cartItem.deliveryOptionId
            ) || deliveryOptions[0];

          const product = cartItem.product || {};
          const deleateCartItems = async () => {
            await axios.delete(`/api/cart-items/${cartItem.productId}`);
            await loadCart();
          };

          return (
            <div key={cartItem.productId} className="cart-item-container">
              <div className="delivery-date">
                Delivery date: {getDeliveryDateString(selectedDeliveryOption)}
              </div>

              <div className="cart-item-details-grid">
                <img
                  className="product-image"
                  src={product.image}
                  alt={product.name || 'Product'}
                />

                <div className="cart-item-details">
                  <div className="product-name">
                    {product.name}
                  </div>
                  <div className="product-price">
                    {formatMony(product.priceCents || 0)}
                  </div>
                  <div className="product-quantity">
                    <span>
                      Quantity: <span className="quantity-label">{cartItem.quantity}</span>
                    </span>
                    <span className="update-quantity-link link-primary">
                      Update
                    </span>
                    <span className="delete-quantity-link link-primary" onClick={deleateCartItems}>
                      Delete
                    </span>
                  </div>
                </div>

                <DeliveryOptions
                  cartItem={cartItem}
                  selectedDeliveryOption={selectedDeliveryOption}
                  deliveryOptions={deliveryOptions}
                  onDeliveryOptionChange={onDeliveryOptionChange}
                  loadCart={loadCart}
                />
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}