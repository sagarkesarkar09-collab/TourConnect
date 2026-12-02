
package com.rohit.dtos;

import java.time.LocalDate;

import com.rohit.entities.Booking;

public class BookingResponse {

    private Long id;
    private String touristName;
    private Long tourPackageId;
    private String tourPackageName;

    private LocalDate bookingDate;
    private LocalDate startDate;
    private LocalDate endDate;

    private Integer travellers;
    private Double totalAmount;
    private String status;

    public BookingResponse() {
    }

    public static BookingResponse fromEntity(Booking booking) {

        BookingResponse response = new BookingResponse();

        response.setId(booking.getId());
        response.setBookingDate(booking.getBookingDate());
        response.setStartDate(booking.getStartDate());
        response.setEndDate(booking.getEndDate());
        response.setTravellers(booking.getTravellers());
        response.setTotalAmount(booking.getTotalAmount());
        response.setStatus(booking.getStatus());

        if (booking.getTourist() != null) {
            response.setTouristName(
                    booking.getTourist().getName()
            );
        }

        if (booking.getTourPackage() != null) {
            response.setTourPackageId(
                    booking.getTourPackage().getId()
            );

            response.setTourPackageName(
                    booking.getTourPackage().getName()
            );
        }

        return response;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTouristName() {
        return touristName;
    }

    public void setTouristName(String touristName) {
        this.touristName = touristName;
    }

    public Long getTourPackageId() {
        return tourPackageId;
    }

    public void setTourPackageId(Long tourPackageId) {
        this.tourPackageId = tourPackageId;
    }

    public String getTourPackageName() {
        return tourPackageName;
    }

    public void setTourPackageName(String tourPackageName) {
        this.tourPackageName = tourPackageName;
    }

    public LocalDate getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(LocalDate bookingDate) {
        this.bookingDate = bookingDate;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public void setStartDate(LocalDate startDate) {
        this.startDate = startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public void setEndDate(LocalDate endDate) {
        this.endDate = endDate;
    }

    public Integer getTravellers() {
        return travellers;
    }

    public void setTravellers(Integer travellers) {
        this.travellers = travellers;
    }

    public Double getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(Double totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
