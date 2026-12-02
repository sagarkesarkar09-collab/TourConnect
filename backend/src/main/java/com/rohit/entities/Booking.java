
package com.rohit.entities;

import java.time.LocalDate;
import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.*;
import lombok.Data;

@Data
@Entity
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private LocalDate bookingDate;
    private LocalDate startDate;
    private LocalDate endDate;

    private Integer travellers;

    private Double totalAmount;

    private String status;

    @ManyToOne
    @JoinColumn(name = "tourist_id", nullable = false)
    private Tourist tourist;

    @ManyToOne
    @JoinColumn(name = "tour_package_id")
    private TourPackage tourPackage;

    @JsonIgnore
    @OneToOne(mappedBy = "booking")
    private Payment payment;

    @JsonIgnore
    @OneToMany(mappedBy = "booking")
    private List<BookingHotel> bookingHotels;

    @JsonIgnore
    @OneToMany(mappedBy = "booking")
    private List<BookingGuide> bookingGuides;
}
