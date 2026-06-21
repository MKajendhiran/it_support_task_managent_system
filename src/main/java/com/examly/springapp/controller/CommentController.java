package com.examly.springapp.controller;

import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;

@RestController
@RequestMapping("/api/comments") 
public class CommentController {

    @GetMapping("/{id}") 
    public ResponseEntity<String> getComment(@PathVariable Long id) {
        return ResponseEntity.ok("Comment " + id);
    }
}
