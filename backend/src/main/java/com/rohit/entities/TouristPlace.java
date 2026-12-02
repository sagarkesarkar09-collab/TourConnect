
package com.rohit.entities;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import lombok.Data;

@Data
@Entity
public class TouristPlace {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private String name;

    @Column(length = 2000)
    private String description;

    private String location;

    private Double entryFee;

    @ManyToOne
    @JoinColumn(name = "destination_id", nullable = false)
    @JsonBackReference("destination-touristPlaces")
    private Destination destination;

    @OneToMany(mappedBy = "touristPlace")
    @JsonManagedReference("touristPlace-placeCategories")
    private List<PlaceCategory> placeCategories;

    @OneToMany(mappedBy = "touristPlace")
    @JsonManagedReference("touristPlace-reviews")
    private List<Review> reviews;
}
