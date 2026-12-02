package com.rohit.dtos;

public class GuideBookingItem {

    private Long bookingId;
    private String tourName;
    private String status;
    private String bookingDate;
    private String startDate;
    private String endDate;
    private Integer numberOfDays;
    private Double amount;

    public GuideBookingItem() {
    }

    public GuideBookingItem(
            Long bookingId,
            String tourName,
            String status,
            String bookingDate,
            String startDate,
            String endDate,
            Integer numberOfDays,
            Double amount) {

        this.bookingId = bookingId;
        this.tourName = tourName;
        this.status = status;
        this.bookingDate = bookingDate;
        this.startDate = startDate;
        this.endDate = endDate;
        this.numberOfDays = numberOfDays;
        this.amount = amount;
    }

    public Long getBookingId() {
        return bookingId;
    }

    public void setBookingId(Long bookingId) {
        this.bookingId = bookingId;
    }

    public String getTourName() {
        return tourName;
    }

    public void setTourName(String tourName) {
        this.tourName = tourName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getBookingDate() {
        return bookingDate;
    }

    public void setBookingDate(String bookingDate) {
        this.bookingDate = bookingDate;
    }

    public String getStartDate() {
        return startDate;
    }

    public void setStartDate(String startDate) {
        this.startDate = startDate;
    }

    public String getEndDate() {
        return endDate;
    }

    public void setEndDate(String endDate) {
        this.endDate = endDate;
    }

    public Integer getNumberOfDays() {
        return numberOfDays;
    }

    public void setNumberOfDays(Integer numberOfDays) {
        this.numberOfDays = numberOfDays;
    }

    public Double getAmount() {
        return amount;
    }

    public void setAmount(Double amount) {
        this.amount = amount;
    }
}