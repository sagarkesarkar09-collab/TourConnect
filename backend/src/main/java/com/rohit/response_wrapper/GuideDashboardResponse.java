package com.rohit.response_wrapper;

import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GuideDashboardResponse {

    private GuideProfile profile;
    private int totalBookings;
    private int totalAssignedTours;
    private List<GuideTourItem> tours;
    private List<GuideBookingItem> bookings;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GuideProfile {
        private long id;
        private String name;
        private String phone;
        private String email;
        private String experience;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GuideTourItem {
        private long id;
        private String name;
        private String destination;
        private Integer durationDays;
        private Double price;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GuideBookingItem {
        private long id;
        private String touristName;
        private String tourPackage;
        private String status;
        private String bookingDate;
        private String startDate;
        private String endDate;
        private Integer numberOfDays;
        private Double amount;
    }
}