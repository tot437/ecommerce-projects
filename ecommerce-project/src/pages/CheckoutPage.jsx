import { Link } from 'react-router';
import './checkout-header.css';
import './CheckoutPage.css';
import { formatMony } from '../utils/mony.js';
import axios from 'axios';
import dayjs from 'dayjs';
import { useState, useEffect } from 'react';

export function CheckoutPage({ cart = [], setCart }) {
  const [deliveryOptions, setDeliveryOption] = useState([]);
  const [localCart, setLocalCart] = useState(cart);

  useEffect(() => {
    setLocalCart(cart);
  }, [cart]);

  useEffect(() => {
    axios.get('/api/delivery-options?expand=estimatedDeliveryTime').then((response) => {
      setDeliveryOption(response.data);
    }).catch((error) => {
      console.error(error);
    });
  }, []);

  const currentCart = setCart ? cart : localCart;
  const updateCart = setCart ? setCart : setLocalCart;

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

  function handleDeliveryOptionChange(productId, deliveryOptionId) {
    updateCart((prevCart) =>
      prevCart.map((cartItem) =>
        cartItem.productId === productId
          ? { ...cartItem, deliveryOptionId }
          : cartItem
      )
    );
  }

  function getPaymentSummary() {
    let totalItems = 0;
    let productCostCents = 0;
    let shippingCostCents = 0;

    currentCart.forEach((cartItem) => {
      const quantity = cartItem.quantity || 0;
      const priceCents = cartItem.product?.priceCents || 0;

      totalItems += quantity;
      productCostCents += priceCents * quantity;

      const selectedDeliveryOption =
        deliveryOptions.find(
          (deliveryOption) => deliveryOption.id === cartItem.deliveryOptionId
        ) || deliveryOptions[0];

      if (selectedDeliveryOption) {
        shippingCostCents += selectedDeliveryOption.priceCents || 0;
      }
    });

    const totalCostBeforeTaxCents = productCostCents + shippingCostCents;
    const taxCents = Math.round(totalCostBeforeTaxCents * 0.1);
    const totalCostCents = totalCostBeforeTaxCents + taxCents;

    return {
      totalItems,
      productCostCents,
      shippingCostCents,
      totalCostBeforeTaxCents,
      taxCents,
      totalCostCents,
    };
  }

  const paymentSummary = getPaymentSummary();

  return (
    <>
      <title>Checkout</title>

      <div className="checkout-header">
        <div className="header-content">
          <div className="checkout-header-left-section">
            <Link to="/">
              <img className="logo" src="images/logo.png" alt="Logo" />
              <img className="mobile-logo" src="images/mobile-logo.png" alt="Mobile logo" />
            </Link>
          </div>

          <div className="checkout-header-middle-section">
            Checkout (<Link className="return-to-home-link" to="/">{paymentSummary.totalItems} items</Link>)
          </div>

          <div className="checkout-header-right-section">
            <img src="images/icons/checkout-lock-icon.png" alt="Secure checkout" />
          </div>
        </div>
      </div>

      <div className="checkout-page">
        <div className="page-title">Review your order</div>

        <div className="checkout-grid">
          <div className="order-summary">
            {deliveryOptions.length > 0 && currentCart.map((cartItem) => {
              const selectedDeliveryOptions =
                deliveryOptions.find(
                  (deliveryOption) => deliveryOption.id === cartItem.deliveryOptionId
                ) || deliveryOptions[0];

              return (
                <div key={cartItem.productId} className="cart-item-container">
                  <div className="delivery-date">
                    Delivery date: {getDeliveryDateString(selectedDeliveryOptions)}
                  </div>

                  <div className="cart-item-details-grid">
                    <img
                      className="product-image"
                      src={cartItem.product.image}
                      alt={cartItem.product.name}
                    />

                    <div className="cart-item-details">
                      <div className="product-name">
                        {cartItem.product.name}
                      </div>
                      <div className="product-price">
                        {formatMony(cartItem.product.priceCents)}
                      </div>
                      <div className="product-quantity">
                        <span>
                          Quantity: <span className="quantity-label">{cartItem.quantity}</span>
                        </span>
                        <span className="update-quantity-link link-primary">
                          Update
                        </span>
                        <span className="delete-quantity-link link-primary">
                          Delete
                        </span>
                      </div>
                    </div>

                    <div className="delivery-options">
                      <div className="delivery-options-title">
                        Choose a delivery option:
                      </div>
                      {deliveryOptions.map((deliveryOption) => {
                        let priceString = 'FREE Shipping';
                        if (deliveryOption.priceCents > 0) {
                          priceString = `${formatMony(
                            deliveryOption.priceCents
                          )} - Shipping`;
                        }

                        const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

                        return (
                          <div
                            key={deliveryOption.id}
                            className="delivery-option"
                            onClick={() =>
                              handleDeliveryOptionChange(cartItem.productId, deliveryOption.id)
                            }
                          >
                            <input
                              type="radio"
                              checked={isChecked}
                              onChange={() =>
                                handleDeliveryOptionChange(cartItem.productId, deliveryOption.id)
                              }
                              className="delivery-option-input"
                              name={`delivery-option-${cartItem.productId}`}
                            />
                            <div>
                              <div className="delivery-option-date">
                                {getDeliveryDateString(deliveryOption)}
                              </div>
                              <div className="delivery-option-price">
                                {priceString}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="payment-summary">
            <div className="payment-summary-title">
              Payment Summary
            </div>

            <div className="payment-summary-row">
              <div>Items ({paymentSummary.totalItems}):</div>
              <div className="payment-summary-money">
                {formatMony(paymentSummary.productCostCents)}
              </div>
            </div>

            <div className="payment-summary-row">
              <div>Shipping &amp; handling:</div>
              <div className="payment-summary-money">
                {formatMony(paymentSummary.shippingCostCents)}
              </div>
            </div>

            <div className="payment-summary-row subtotal-row">
              <div>Total before tax:</div>
              <div className="payment-summary-money">
                {formatMony(paymentSummary.totalCostBeforeTaxCents)}
              </div>
            </div>

            <div className="payment-summary-row">
              <div>Estimated tax (10%):</div>
              <div className="payment-summary-money">
                {formatMony(paymentSummary.taxCents)}
              </div>
            </div>

            <div className="payment-summary-row total-row">
              <div>Order total:</div>
              <div className="payment-summary-money">
                {formatMony(paymentSummary.totalCostCents)}
              </div>
            </div>

            <button className="place-order-button button-primary">
              Place your order
            </button>
          </div>
        </div>
      </div>
    </>
  );
}