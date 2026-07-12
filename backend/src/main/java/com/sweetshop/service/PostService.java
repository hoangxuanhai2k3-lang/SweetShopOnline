package com.sweetshop.service;

import com.sweetshop.entity.Post;
import com.sweetshop.repository.PostRepository;

import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PostService {

    private final PostRepository postRepository;

    public PostService(PostRepository postRepository) {
        this.postRepository = postRepository;
    }

    public List<Post> getPublicPosts() {
        return postRepository.findByActiveTrueOrderByCreatedAtDesc();
    }

    public List<Post> getAllPostsForAdmin() {
        return postRepository.findAllByOrderByCreatedAtDesc();
    }

    public Post getPostById(Long id) {
        return postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết"));
    }

    public Post createPost(Post post) {
        post.setId(null);

        if (post.getActive() == null) {
            post.setActive(true);
        }

        return postRepository.save(post);
    }

    public Post updatePost(Long id, Post post) {
        Post oldPost = getPostById(id);

        oldPost.setTitle(post.getTitle());
        oldPost.setSummary(post.getSummary());
        oldPost.setContent(post.getContent());
        oldPost.setThumbnail(post.getThumbnail());

        if (post.getActive() != null) {
            oldPost.setActive(post.getActive());
        }

        return postRepository.save(oldPost);
    }

    public void deletePost(Long id) {
        Post post = getPostById(id);
        postRepository.delete(post);
    }
}