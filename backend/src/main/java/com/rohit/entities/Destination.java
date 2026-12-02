
package com.rohit.entities;

import java.util.List;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonManagedReference;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import lombok.Data;

@Data
@Entity
@Table(name = "destination")
public class Destination {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private long id;

    private String name;
    private String description;
    private String state;
    private String country;

    @OneToMany(mappedBy = "destination")
    @JsonManagedReference("destination-touristPlaces")
    private List<TouristPlace> touristPlaces;

    @ManyToMany(mappedBy = "destinations")
    @JsonIgnore
    private List<TourPackage> tourPackages;
}
