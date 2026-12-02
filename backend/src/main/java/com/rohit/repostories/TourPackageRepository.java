
package com.rohit.repostories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.rohit.entities.TourPackage;

@Repository
public interface TourPackageRepository
        extends JpaRepository<TourPackage, Long> {

    List<TourPackage> findByGuideId(Long guideId);
}
