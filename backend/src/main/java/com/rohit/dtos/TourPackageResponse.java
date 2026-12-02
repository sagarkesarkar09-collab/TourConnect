package com.rohit.dtos;

import java.util.ArrayList;
import java.util.List;

import com.rohit.entities.Destination;
import com.rohit.entities.TourPackage;
import com.rohit.entities.TourPackageImage;

public class TourPackageResponse {

    private Long id;

    private String name;

    private String description;

    private Integer durationDays;

    private Double price;

    // MULTIPLE DESTINATIONS
    private List<DestinationInfo> destinations = new ArrayList<>();

    private Long hotelId;

    private String hotelName;

    private Long guideId;

    private String guideName;

    // Uploaded package image URLs
    private List<String> imageUrls = new ArrayList<>();

    public TourPackageResponse() {
    }

    // =====================================================
    // CONVERT ENTITY TO RESPONSE DTO
    // =====================================================

    public static TourPackageResponse fromEntity(TourPackage item) {

        TourPackageResponse dto = new TourPackageResponse();

        if (item == null) {
            return dto;
        }

        dto.id = item.getId();
        dto.name = item.getName();
        dto.description = item.getDescription();
        dto.durationDays = item.getDurationDays();
        dto.price = item.getPrice();

        // MULTIPLE DESTINATIONS
        if (item.getDestinations() != null) {

            dto.destinations = item.getDestinations()
                    .stream()
                    .filter(destination -> destination != null)
                    .map(DestinationInfo::fromEntity)
                    .toList();
        }

        // HOTEL
        if (item.getHotel() != null) {

            dto.hotelId = item.getHotel().getId();

            dto.hotelName = item.getHotel().getName();
        }

        // GUIDE
        if (item.getGuide() != null) {

            dto.guideId = item.getGuide().getId();

            dto.guideName = item.getGuide().getName();
        }

        // PACKAGE IMAGES
        if (item.getImages() != null) {

            dto.imageUrls = item.getImages()
                    .stream()
                    .filter(image -> image != null)
                    .map(TourPackageImage::getImageUrl)
                    .filter(url -> url != null && !url.isBlank())
                    .toList();
        }

        return dto;
    }

    // =====================================================
    // GETTERS AND SETTERS
    // =====================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Integer getDurationDays() {
        return durationDays;
    }

    public void setDurationDays(Integer durationDays) {
        this.durationDays = durationDays;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    public List<DestinationInfo> getDestinations() {
        return destinations;
    }

    public void setDestinations(List<DestinationInfo> destinations) {
        this.destinations = destinations;
    }

    public Long getHotelId() {
        return hotelId;
    }

    public void setHotelId(Long hotelId) {
        this.hotelId = hotelId;
    }

    public String getHotelName() {
        return hotelName;
    }

    public void setHotelName(String hotelName) {
        this.hotelName = hotelName;
    }

    public Long getGuideId() {
        return guideId;
    }

    public void setGuideId(Long guideId) {
        this.guideId = guideId;
    }

    public String getGuideName() {
        return guideName;
    }

    public void setGuideName(String guideName) {
        this.guideName = guideName;
    }

    public List<String> getImageUrls() {
        return imageUrls;
    }

    public void setImageUrls(List<String> imageUrls) {
        this.imageUrls = imageUrls;
    }

    // =====================================================
    // DESTINATION RESPONSE DTO
    // =====================================================

    public static class DestinationInfo {

        private Long id;

        private String name;

        private String description;

        private String state;

        private String country;

        public DestinationInfo() {
        }

        public static DestinationInfo fromEntity(Destination destination) {

            DestinationInfo dto = new DestinationInfo();

            dto.id = destination.getId();
            dto.name = destination.getName();
            dto.description = destination.getDescription();
            dto.state = destination.getState();
            dto.country = destination.getCountry();

            return dto;
        }

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
        }

        public String getName() {
            return name;
        }

        public void setName(String name) {
            this.name = name;
        }

        public String getDescription() {
            return description;
        }

        public void setDescription(String description) {
            this.description = description;
        }

        public String getState() {
            return state;
        }

        public void setState(String state) {
            this.state = state;
        }

        public String getCountry() {
            return country;
        }

        public void setCountry(String country) {
            this.country = country;
        }
    }
}