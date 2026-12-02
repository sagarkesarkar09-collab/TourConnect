package com.rohit.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.rohit.dtos.TourPackageResponse;
import com.rohit.entities.Destination;
import com.rohit.entities.Guide;
import com.rohit.entities.Hotel;
import com.rohit.entities.TourPackage;
import com.rohit.entities.TourPackageImage;
import com.rohit.repostories.DestinationRepository;
import com.rohit.repostories.GuideRepository;
import com.rohit.repostories.HotelRepository;
import com.rohit.repostories.TourPackageRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

import tools.jackson.databind.ObjectMapper;

@Service
public class TourPackageService {

    @Autowired
    private Response response;

    @Autowired
    private TourPackageRepository tourPackageRepository;

    @Autowired
    private DestinationRepository destinationRepository;

    @Autowired
    private GuideRepository guideRepository;

    @Autowired
    private HotelRepository hotelRepository;

    @Autowired
    private ObjectMapper objectMapper;

    @Value("${app.upload.tour-package-dir:uploads/tour-packages}")
    private String uploadDirectory;

    private static final long MAX_IMAGE_SIZE = 5 * 1024 * 1024;
    private static final int MAX_IMAGES_PER_REQUEST = 10;

    // ADD TOUR PACKAGE
    @Transactional
    public ResponseEntity<CustomResponse> addTourPackage(TourPackage tourPackage) {

        if (tourPackage == null) {
            return badRequest("Tour package details are required");
        }

        ResponseEntity<CustomResponse> validation =
                validateTourPackage(tourPackage);

        if (validation != null) {
            return validation;
        }

        ResponseEntity<CustomResponse> destinationError =
                resolveDestinations(tourPackage);

        if (destinationError != null) {
            return destinationError;
        }

        ResponseEntity<CustomResponse> relationError =
                resolveOptionalRelations(tourPackage);

        if (relationError != null) {
            return relationError;
        }

        tourPackage.setId(0);
        tourPackage.setImages(new ArrayList<>());

        TourPackage saved = tourPackageRepository.save(tourPackage);

        return response.send(
                "Tour Package Added Successfully",
                TourPackageResponse.fromEntity(saved),
                HttpStatus.CREATED
        );
    }

    // ADD TOUR PACKAGE WITH IMAGES
    @Transactional
    public ResponseEntity<CustomResponse> addTourPackageWithImages(
            String tourPackageJson,
            MultipartFile[] images) {

        if (tourPackageJson == null || tourPackageJson.isBlank()) {
            return badRequest("Tour package details are required");
        }

        TourPackage tourPackage;

        try {
            tourPackage = objectMapper.readValue(
                    tourPackageJson,
                    TourPackage.class
            );
        } catch (Exception ex) {
            return badRequest("Invalid tour package JSON");
        }

        ResponseEntity<CustomResponse> validation =
                validateTourPackage(tourPackage);

        if (validation != null) {
            return validation;
        }

        ResponseEntity<CustomResponse> destinationError =
                resolveDestinations(tourPackage);

        if (destinationError != null) {
            return destinationError;
        }

        ResponseEntity<CustomResponse> relationError =
                resolveOptionalRelations(tourPackage);

        if (relationError != null) {
            return relationError;
        }

        ResponseEntity<CustomResponse> imageValidation =
                validateImages(images);

        if (imageValidation != null) {
            return imageValidation;
        }

        List<Path> savedFiles = new ArrayList<>();

        try {
            tourPackage.setId(0);
            tourPackage.setImages(new ArrayList<>());

            if (images != null) {
                for (MultipartFile file : images) {

                    if (file == null || file.isEmpty()) {
                        continue;
                    }

                    TourPackageImage packageImage =
                            new TourPackageImage();

                    packageImage.setImageUrl(
                            saveImage(file, savedFiles)
                    );

                    packageImage.setTourPackage(tourPackage);

                    tourPackage.getImages().add(packageImage);
                }
            }

            TourPackage saved =
                    tourPackageRepository.save(tourPackage);

            return response.send(
                    "Tour Package Added Successfully With Images",
                    TourPackageResponse.fromEntity(saved),
                    HttpStatus.CREATED
            );

        } catch (IOException ex) {

            deleteFilesQuietly(savedFiles);

            return response.send(
                    "Unable to save uploaded images",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );

        } catch (RuntimeException ex) {

            deleteFilesQuietly(savedFiles);
            throw ex;
        }
    }

    // UPLOAD IMAGES TO EXISTING TOUR PACKAGE
    @Transactional
    public ResponseEntity<CustomResponse> uploadImages(
            long id,
            MultipartFile[] images) {

        Optional<TourPackage> optional =
                tourPackageRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        ResponseEntity<CustomResponse> imageValidation =
                validateImages(images);

        if (imageValidation != null) {
            return imageValidation;
        }

        if (images == null || images.length == 0) {
            return badRequest("Please select at least one image");
        }

        TourPackage tourPackage = optional.get();

        if (tourPackage.getImages() == null) {
            tourPackage.setImages(new ArrayList<>());
        }

        long incomingCount = countNonEmptyImages(images);

        if (tourPackage.getImages().size() + incomingCount
                > MAX_IMAGES_PER_REQUEST) {

            return badRequest(
                    "A tour package can have at most "
                            + MAX_IMAGES_PER_REQUEST + " images"
            );
        }

        List<Path> savedFiles = new ArrayList<>();

        try {

            for (MultipartFile file : images) {

                if (file == null || file.isEmpty()) {
                    continue;
                }

                TourPackageImage packageImage =
                        new TourPackageImage();

                packageImage.setImageUrl(
                        saveImage(file, savedFiles)
                );

                packageImage.setTourPackage(tourPackage);

                tourPackage.getImages().add(packageImage);
            }

            TourPackage saved =
                    tourPackageRepository.save(tourPackage);

            return response.send(
                    "Tour Package Images Uploaded Successfully",
                    TourPackageResponse.fromEntity(saved),
                    HttpStatus.OK
            );

        } catch (IOException ex) {

            deleteFilesQuietly(savedFiles);

            return response.send(
                    "Unable to save uploaded images",
                    null,
                    HttpStatus.INTERNAL_SERVER_ERROR
            );

        } catch (RuntimeException ex) {

            deleteFilesQuietly(savedFiles);
            throw ex;
        }
    }

    // GET ALL TOUR PACKAGES
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getAllTourPackages() {

        List<TourPackageResponse> packages =
                tourPackageRepository.findAll()
                        .stream()
                        .map(TourPackageResponse::fromEntity)
                        .toList();

        return response.send(
                "Tour Packages Fetched Successfully",
                packages,
                HttpStatus.OK
        );
    }

    // GET TOUR PACKAGE BY ID
    @Transactional(readOnly = true)
    public ResponseEntity<CustomResponse> getTourPackageById(long id) {

        Optional<TourPackage> optional =
                tourPackageRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        return response.send(
                "Tour Package Fetched Successfully",
                TourPackageResponse.fromEntity(optional.get()),
                HttpStatus.OK
        );
    }

    // UPDATE TOUR PACKAGE
    @Transactional
    public ResponseEntity<CustomResponse> updateTourPackage(
            long id,
            TourPackage request) {

        if (request == null) {
            return badRequest("Tour package details are required");
        }

        Optional<TourPackage> optional =
                tourPackageRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        ResponseEntity<CustomResponse> validation =
                validateTourPackage(request);

        if (validation != null) {
            return validation;
        }

        ResponseEntity<CustomResponse> destinationError =
                resolveDestinations(request);

        if (destinationError != null) {
            return destinationError;
        }

        ResponseEntity<CustomResponse> relationError =
                resolveOptionalRelations(request);

        if (relationError != null) {
            return relationError;
        }

        TourPackage existing = optional.get();

        existing.setName(request.getName());
        existing.setDescription(request.getDescription());
        existing.setPrice(request.getPrice());
        existing.setDurationDays(request.getDurationDays());

        existing.setDestinations(
                new ArrayList<>(request.getDestinations())
        );

        existing.setHotel(request.getHotel());
        existing.setGuide(request.getGuide());

        TourPackage updated =
                tourPackageRepository.save(existing);

        return response.send(
                "Tour Package Updated Successfully",
                TourPackageResponse.fromEntity(updated),
                HttpStatus.OK
        );
    }

    // ASSIGN GUIDE
    @Transactional
    public ResponseEntity<CustomResponse> assignGuide(
            long packageId,
            Long guideId) {

        if (guideId == null || guideId <= 0) {
            return badRequest("Please provide a valid guide ID");
        }

        Optional<TourPackage> packageOpt =
                tourPackageRepository.findById(packageId);

        if (packageOpt.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        Optional<Guide> guideOpt =
                guideRepository.findById(guideId);

        if (guideOpt.isEmpty()) {
            return response.send(
                    "Guide not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TourPackage tourPackage = packageOpt.get();

        tourPackage.setGuide(guideOpt.get());

        TourPackage saved =
                tourPackageRepository.save(tourPackage);

        return response.send(
                "Guide Assigned To Tour Package Successfully",
                TourPackageResponse.fromEntity(saved),
                HttpStatus.OK
        );
    }

    // REMOVE GUIDE
    @Transactional
    public ResponseEntity<CustomResponse> unassignGuide(long packageId) {

        Optional<TourPackage> packageOpt =
                tourPackageRepository.findById(packageId);

        if (packageOpt.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TourPackage tourPackage = packageOpt.get();

        tourPackage.setGuide(null);

        TourPackage saved =
                tourPackageRepository.save(tourPackage);

        return response.send(
                "Guide Removed From Tour Package Successfully",
                TourPackageResponse.fromEntity(saved),
                HttpStatus.OK
        );
    }

    // ASSIGN HOTEL
    @Transactional
    public ResponseEntity<CustomResponse> assignHotel(
            long packageId,
            Long hotelId) {

        if (hotelId == null || hotelId <= 0) {
            return badRequest("Please provide a valid hotel ID");
        }

        Optional<TourPackage> packageOpt =
                tourPackageRepository.findById(packageId);

        if (packageOpt.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        Optional<Hotel> hotelOpt =
                hotelRepository.findById(hotelId);

        if (hotelOpt.isEmpty()) {
            return response.send(
                    "Hotel not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TourPackage tourPackage = packageOpt.get();

        tourPackage.setHotel(hotelOpt.get());

        TourPackage saved =
                tourPackageRepository.save(tourPackage);

        return response.send(
                "Hotel Assigned To Tour Package Successfully",
                TourPackageResponse.fromEntity(saved),
                HttpStatus.OK
        );
    }

    // REMOVE HOTEL
    @Transactional
    public ResponseEntity<CustomResponse> unassignHotel(long packageId) {

        Optional<TourPackage> packageOpt =
                tourPackageRepository.findById(packageId);

        if (packageOpt.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TourPackage tourPackage = packageOpt.get();

        tourPackage.setHotel(null);

        TourPackage saved =
                tourPackageRepository.save(tourPackage);

        return response.send(
                "Hotel Removed From Tour Package Successfully",
                TourPackageResponse.fromEntity(saved),
                HttpStatus.OK
        );
    }

    // DELETE TOUR PACKAGE
    @Transactional
    public ResponseEntity<CustomResponse> deleteTourPackage(long id) {

        Optional<TourPackage> optional =
                tourPackageRepository.findById(id);

        if (optional.isEmpty()) {
            return response.send(
                    "Tour Package not found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        TourPackage tourPackage = optional.get();

        if (tourPackage.getImages() != null) {

            for (TourPackageImage image : tourPackage.getImages()) {
                deleteStoredImage(image.getImageUrl());
            }
        }

        tourPackageRepository.delete(tourPackage);

        return response.send(
                "Tour Package Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }

    // VALIDATE TOUR PACKAGE
    private ResponseEntity<CustomResponse> validateTourPackage(
            TourPackage tourPackage) {

        if (tourPackage.getName() == null
                || tourPackage.getName().isBlank()) {

            return badRequest("Package name is required");
        }

        if (tourPackage.getDestinations() == null
                || tourPackage.getDestinations().isEmpty()) {

            return badRequest("Please select at least one destination");
        }

        if (tourPackage.getPrice() == null
                || tourPackage.getPrice() < 0) {

            return badRequest("Please enter a valid package price");
        }

        if (tourPackage.getDurationDays() == null
                || tourPackage.getDurationDays() < 1) {

            return badRequest("Duration must be at least one day");
        }

        return null;
    }

    // RESOLVE DESTINATION IDS
    private ResponseEntity<CustomResponse> resolveDestinations(
            TourPackage tourPackage) {

        List<Destination> resolved = new ArrayList<>();

        for (Destination requested : tourPackage.getDestinations()) {

            if (requested == null || requested.getId() <= 0) {
                return badRequest("Invalid destination ID");
            }

            Optional<Destination> destination =
                    destinationRepository.findById(requested.getId());

            if (destination.isEmpty()) {

                return response.send(
                        "Destination not found: " + requested.getId(),
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            boolean alreadyAdded = resolved.stream()
                    .anyMatch(item ->
                            item.getId() == destination.get().getId()
                    );

            if (!alreadyAdded) {
                resolved.add(destination.get());
            }
        }

        if (resolved.isEmpty()) {
            return badRequest("Please select at least one valid destination");
        }

        tourPackage.setDestinations(resolved);

        return null;
    }

    // RESOLVE HOTEL AND GUIDE
    private ResponseEntity<CustomResponse> resolveOptionalRelations(
            TourPackage tourPackage) {

        if (tourPackage.getHotel() != null) {

            long hotelId = tourPackage.getHotel().getId();

            if (hotelId <= 0) {
                return badRequest("Invalid hotel ID");
            }

            Optional<Hotel> hotel =
                    hotelRepository.findById(hotelId);

            if (hotel.isEmpty()) {
                return response.send(
                        "Hotel not found: " + hotelId,
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            tourPackage.setHotel(hotel.get());
        }

        if (tourPackage.getGuide() != null) {

            long guideId = tourPackage.getGuide().getId();

            if (guideId <= 0) {
                return badRequest("Invalid guide ID");
            }

            Optional<Guide> guide =
                    guideRepository.findById(guideId);

            if (guide.isEmpty()) {
                return response.send(
                        "Guide not found: " + guideId,
                        null,
                        HttpStatus.NOT_FOUND
                );
            }

            tourPackage.setGuide(guide.get());
        }

        return null;
    }

    // BAD REQUEST RESPONSE
    private ResponseEntity<CustomResponse> badRequest(String message) {
        return response.send(
                message,
                null,
                HttpStatus.BAD_REQUEST
        );
    }

    // VALIDATE IMAGES
    private ResponseEntity<CustomResponse> validateImages(
            MultipartFile[] images) {

        if (images == null || images.length == 0) {
            return null;
        }

        if (images.length > MAX_IMAGES_PER_REQUEST) {
            return badRequest(
                    "You can upload at most "
                            + MAX_IMAGES_PER_REQUEST
                            + " images per request"
            );
        }

        for (MultipartFile file : images) {

            if (file == null || file.isEmpty()) {
                continue;
            }

            if (file.getSize() > MAX_IMAGE_SIZE) {
                return badRequest(
                        "Each image must be 5 MB or smaller"
                );
            }

            String contentType = file.getContentType();

            if (contentType == null
                    || !List.of(
                            "image/jpeg",
                            "image/png",
                            "image/webp",
                            "image/gif"
                    ).contains(contentType.toLowerCase())) {

                return badRequest(
                        "Only JPG, PNG, WEBP, and GIF images are allowed"
                );
            }
        }

        return null;
    }

    // SAVE IMAGE
    private String saveImage(
            MultipartFile file,
            List<Path> savedFiles) throws IOException {

        Path directory = Paths.get(uploadDirectory)
                .toAbsolutePath()
                .normalize();

        Files.createDirectories(directory);

        String contentType = file.getContentType();
        String extension;

        if ("image/jpeg".equalsIgnoreCase(contentType)) {
            extension = ".jpg";
        } else if ("image/png".equalsIgnoreCase(contentType)) {
            extension = ".png";
        } else if ("image/webp".equalsIgnoreCase(contentType)) {
            extension = ".webp";
        } else if ("image/gif".equalsIgnoreCase(contentType)) {
            extension = ".gif";
        } else {
            throw new IOException("Unsupported image type");
        }

        String filename = UUID.randomUUID() + extension;

        Path target = directory.resolve(filename).normalize();

        if (!target.startsWith(directory)) {
            throw new IOException("Invalid image path");
        }

        Files.copy(file.getInputStream(), target);

        savedFiles.add(target);

        return "/images/tour-packages/" + filename;
    }

    // COUNT NON-EMPTY IMAGES
    private long countNonEmptyImages(MultipartFile[] images) {

        if (images == null) {
            return 0;
        }

        return Arrays.stream(images)
                .filter(file -> file != null && !file.isEmpty())
                .count();
    }

    // CLEAN UP FILES AFTER FAILED UPLOAD
    private void deleteFilesQuietly(List<Path> files) {

        for (Path file : files) {

            try {
                Files.deleteIfExists(file);
            } catch (IOException ignored) {
                // Log this exception in production.
            }
        }
    }

    // DELETE STORED IMAGE
    private void deleteStoredImage(String imageUrl) {

        if (imageUrl == null
                || !imageUrl.startsWith("/images/tour-packages/")) {
            return;
        }

        String filename =
                imageUrl.substring("/images/tour-packages/".length());

        if (!filename.matches(
                "[a-fA-F0-9-]+\\.(jpg|png|webp|gif)")) {
            return;
        }

        try {

            Path directory = Paths.get(uploadDirectory)
                    .toAbsolutePath()
                    .normalize();

            Path file = directory.resolve(filename).normalize();

            if (file.startsWith(directory)) {
                Files.deleteIfExists(file);
            }

        } catch (IOException ignored) {
            // Log this exception in production.
        }
    }
}