package com.rohit.services;

import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;

@Service
public class RazorpayGatewayService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    public String getKeyId() {
        return keyId;
    }

    private RazorpayClient client() throws RazorpayException {
        return new RazorpayClient(keyId, keySecret);
    }

    public String createOrder(long amountInPaise, String receipt)
            throws RazorpayException {

        if (amountInPaise <= 0) {
            throw new IllegalArgumentException("Amount must be greater than zero.");
        }

        JSONObject orderRequest = new JSONObject();
        orderRequest.put("amount", amountInPaise);
        orderRequest.put("currency", "INR");
        orderRequest.put("receipt", receipt);

        com.razorpay.Order order = client().orders.create(orderRequest);
        return order.get("id").toString();
    }

    public boolean verifySignature(
            String orderId,
            String paymentId,
            String signature) throws RazorpayException {

        JSONObject options = new JSONObject();
        options.put("razorpay_order_id", orderId);
        options.put("razorpay_payment_id", paymentId);
        options.put("razorpay_signature", signature);

        return Utils.verifyPaymentSignature(options, keySecret);
    }

    public boolean isPaymentCaptured(
            String orderId,
            String paymentId,
            long expectedAmountInPaise) throws RazorpayException {

        com.razorpay.Payment payment = client().payments.fetch(paymentId);

        String actualOrderId = payment.get("order_id").toString();
        String status = payment.get("status").toString();
        long actualAmount = Long.parseLong(
                payment.get("amount").toString());

        return orderId.equals(actualOrderId)
                && "captured".equalsIgnoreCase(status)
                && actualAmount == expectedAmountInPaise;
    }
}