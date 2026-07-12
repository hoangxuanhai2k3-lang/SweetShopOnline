package com.sweetshop.controller;

import com.sweetshop.entity.Post;
import com.sweetshop.service.PostService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "http://localhost:5173")
public class PostController {

    private final PostService postService;

    public PostController(PostService postService) {
        this.postService = postService;
    }

    /*
     * Trang khách hàng lấy bài viết đang hiển thị.
     */
    @GetMapping
    public List<Post> getPublicPosts() {
        return postService.getPublicPosts();
    }

    /*
     * Admin lấy toàn bộ bài viết.
     */
    @GetMapping("/admin")
    public List<Post> getAllPostsForAdmin() {
        return postService.getAllPostsForAdmin();
    }

    @GetMapping("/{id}")
    public Post getById(@PathVariable Long id) {
        return postService.getPostById(id);
    }

    @PostMapping
    public Post create(@RequestBody Post post) {
        return postService.createPost(post);
    }

    @PutMapping("/{id}")
    public Post update(
            @PathVariable Long id,
            @RequestBody Post post) {

        return postService.updatePost(id, post);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<String> delete(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.ok("Xóa bài viết thành công");
    }
}