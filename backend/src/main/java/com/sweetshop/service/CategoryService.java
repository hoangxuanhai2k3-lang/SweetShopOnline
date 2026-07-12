package com.sweetshop.service;

import com.sweetshop.entity.Category;
import com.sweetshop.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(
            CategoryRepository categoryRepository) {

        this.categoryRepository = categoryRepository;
    }

    // Lấy tất cả danh mục
    public List<Category> getAllCategories() {
        return categoryRepository.findAll();
    }

    // Lấy danh mục theo id
    public Category getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new RuntimeException(
                        "Không tìm thấy danh mục có id: " + id));
    }

    // Thêm danh mục
    public Category createCategory(Category category) {
        return categoryRepository.save(category);
    }

    // Cập nhật danh mục
    public Category updateCategory(
            Long id,
            Category category) {

        Category oldCategory = getCategoryById(id);

        oldCategory.setName(category.getName());
        oldCategory.setDescription(category.getDescription());

        if (category.getActive() != null) {
            oldCategory.setActive(category.getActive());
        }

        return categoryRepository.save(oldCategory);
    }

    // Xóa thật danh mục khỏi database
    public void deleteCategory(Long id) {
        Category category = getCategoryById(id);

        categoryRepository.delete(category);
    }
}