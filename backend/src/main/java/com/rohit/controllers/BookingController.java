package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.rohit.dtos.DemoBookingRequest;
import com.rohit.dtos.RazorpayVerifyRequest;
import com.rohit.entities.Booking;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.BookingService;

@RestController
@RequestMapping("/api/v1/booking")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // Existing demo checkout endpoint.
    @PostMapping("/demo-checkout")
    @PreAuthorize("hasAuthority('TOURIST')")
    public ResponseEntity<CustomResponse> createDemoBooking(
            @RequestBody DemoBookingRequest request) {
        return bookingService.createDemoBooking(request);
    }

    // Create a pending booking and Razorpay order.
    @PostMapping("/razorpay/order")
    @PreAuthorize("hasAuthority('TOURIST')")
    public ResponseEntity<CustomResponse> createRazorpayOrder(
            @RequestBody DemoBookingRequest request) {
        return bookingService.createRazorpayOrder(request);
    }

    // Verify payment with the backend before confirming the booking.
    @PostMapping("/razorpay/verify")
    @PreAuthorize("hasAuthority('TOURIST')")
    public ResponseEntity<CustomResponse> verifyRazorpayPayment(
            @RequestBody RazorpayVerifyRequest request) {
        return bookingService.verifyRazorpayPayment(request);
    }

    // Existing admin endpoint.
    @GetMapping("/all")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // Existing booking lookup endpoint.
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ADMIN', 'TOURIST')")
    public ResponseEntity<CustomResponse> getBookingById(
            @PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    // Existing admin endpoint.
    @PutMapping("/update-status/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> updateBookingStatus(
            @PathVariable Long id,
            @RequestBody Booking booking) {
        return bookingService.updateBookingStatus(id, booking);
    }

    // Existing admin endpoint.
    @DeleteMapping("/delete/{id}")
    @PreAuthorize("hasAuthority('ADMIN')")
    public ResponseEntity<CustomResponse> deleteBooking(
            @PathVariable Long id) {
        return bookingService.deleteBooking(id);
    }
}