package com.rohit.controllers;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.rohit.entities.Category;
import com.rohit.response_wrapper.CustomResponse;
import com.rohit.services.CategoryService;

@RestController
@RequestMapping("/api/v1/category")
@CrossOrigin(origins = "http://localhost:5173")
public class CategoryController {

    @Autowired
    private CategoryService categoryService;

    @PostMapping("/add")
    public ResponseEntity<CustomResponse> addCategory(
            @RequestBody Category category) {
        return categoryService.addCategory(category);
    }

    @GetMapping("/all")
    public ResponseEntity<CustomResponse> getAllCategories() {
        return categoryService.getAllCategories();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CustomResponse> getCategoryById(
            @PathVariable long id) {
        return categoryService.getCategoryById(id);
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<CustomResponse> updateCategory(
            @PathVariable long id,
            @RequestBody Category category) {
        return categoryService.updateCategory(id, category);
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<CustomResponse> deleteCategory(
            @PathVariable long id) {
        return categoryService.deleteCategory(id);
    }
}