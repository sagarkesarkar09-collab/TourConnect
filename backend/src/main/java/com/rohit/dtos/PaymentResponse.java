package com.rohit.dtos;

import java.time.LocalDateTime;

import com.rohit.entities.Payment;

public class PaymentResponse {

    private Long id;
    private Double amount;
    private String paymentMethod;
    private String paymentStatus;
    private String transactionId;
    private LocalDateTime paymentDate;
    private Long bookingId;

    public PaymentResponse() {
    }

    public PaymentResponse(
            Long id,
            Double amount,
            String paymentMethod,
            String paymentStatus,
            String transactionId,
            LocalDateTime paymentDate,
            Long bookingId) {
        this.id = id;
        this.amount = amount;
        this.paymentMethod = paymentMethod;
        this.paymentStatus = paymentStatus;
        this.transactionId = transactionId;
        this.paymentDate = paymentDate;
        this.bookingId = bookingId;
    }

    public static PaymentResponse fromEntity(Payment payment) {
        Long bookingId = payment.getBooking() == null
                ? null
                : payment.getBooking().getId();

        return new PaymentResponse(
                payment.getId(),
                payment.getAmount(),
                payment.getPaymentMethod(),
                payment.getPaymentStatus(),
                payment.getTransactionId(),
                payment.getPaymentDate(),
                bookingId
        );
    }

    public Long getId() {
        return id;
    }

    public Double getAmount() {
        return amount;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public String getTransactionId() {
        return transactionId;
    }

    public LocalDateTime getPaymentDate() {
        return paymentDate;
    }

    public Long getBookingId() {
        return bookingId;
    }
}