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
public class BookingHotel {
	  @Id
	    @GeneratedValue(strategy = GenerationType.AUTO)
	    private long id;

	    private Integer numberOfRooms;
	    private Double amount;

	    @ManyToOne
	    @JoinColumn(name = "booking_id", nullable = false)
	    private Booking booking;

	    @ManyToOne
	    @JoinColumn(name = "hotel_id", nullable = false)
	    private Hotel hotel;

	    @ManyToOne
	    @JoinColumn(name = "room_id")
	    private Room room;
}
