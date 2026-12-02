package com.rohit.services;

import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import com.rohit.entities.Category;
import com.rohit.repostories.CategoryRepository;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.response_wrapper.Response;

@Service
public class CategoryService {

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private Response response;

    private Category toResponseCategory(Category category) {

        Category result = new Category();

        result.setId(category.getId());
        result.setName(category.getName());
        result.setDescription(category.getDescription());

        // Prevent nested place-category data in category responses.
        result.setPlaceCategories(null);

        return result;
    }

    public ResponseEntity<CustomResponse> addCategory(Category category) {

        Category savedCategory =
                categoryRepository.save(category);

        return response.send(
                "Category Added Successfully",
                toResponseCategory(savedCategory),
                HttpStatus.CREATED
        );
    }

    public ResponseEntity<CustomResponse> getAllCategories() {

        List<Category> categories =
                categoryRepository.findAll();

        List<Category> result = categories.stream()
                .map(this::toResponseCategory)
                .toList();

        return response.send(
                "Categories Retrieved Successfully",
                result,
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> getCategoryById(long id) {

        Optional<Category> optionalCategory =
                categoryRepository.findById(id);

        if (optionalCategory.isEmpty()) {
            return response.send(
                    "Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        return response.send(
                "Category Retrieved Successfully",
                toResponseCategory(optionalCategory.get()),
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> updateCategory(
            long id, Category category) {

        Optional<Category> optionalCategory =
                categoryRepository.findById(id);

        if (optionalCategory.isEmpty()) {
            return response.send(
                    "Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        Category existingCategory = optionalCategory.get();

        existingCategory.setName(category.getName());
        existingCategory.setDescription(category.getDescription());

        Category updatedCategory =
                categoryRepository.save(existingCategory);

        return response.send(
                "Category Updated Successfully",
                toResponseCategory(updatedCategory),
                HttpStatus.OK
        );
    }

    public ResponseEntity<CustomResponse> deleteCategory(long id) {

        Optional<Category> optionalCategory =
                categoryRepository.findById(id);

        if (optionalCategory.isEmpty()) {
            return response.send(
                    "Category Not Found",
                    null,
                    HttpStatus.NOT_FOUND
            );
        }

        categoryRepository.delete(optionalCategory.get());

        return response.send(
                "Category Deleted Successfully",
                null,
                HttpStatus.OK
        );
    }
}