package com.rohit.entities;



import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;
@Data
@Entity
public class BookingGuide {
	@Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private int numberOfDays;
    private Double amount;

    @ManyToOne
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne
    @JoinColumn(name = "guide_id", nullable = false)
    private Guide guide;
}
