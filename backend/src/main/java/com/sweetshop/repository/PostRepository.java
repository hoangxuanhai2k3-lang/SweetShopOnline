package com.sweetshop.repository;

import com.sweetshop.entity.Post;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PostRepository extends JpaRepository<Post, Long> {

    List<Post> findByActiveTrueOrderByCreatedAtDesc();

    List<Post> findAllByOrderByCreatedAtDesc();
}