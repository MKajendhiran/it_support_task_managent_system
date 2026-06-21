package com.examly.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.examly.springapp.model.Comment;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    
}
